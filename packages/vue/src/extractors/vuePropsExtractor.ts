import {
  type DocgenPropDescriptor,
  docgenPropsToJsonSchema,
  type PropsSchemaExtractionResult,
  type PropsSchemaExtractor,
} from "@jse/ui-schema";
import type { Component } from "vue";

const DEFAULT_IGNORED_CONTEXT_PROPS = new Set<string>([
  "modelValue",
  "path",
  "mode",
  "existingKeys",
  "disabled",
  "readOnly",
  "values",
  "valueType",
  "schema",
  "options",
  "uiOptions",
  "onUpdate",
  "onCommit",
  "onCancel",
]);

interface VueRuntimePropOption {
  type?: unknown;
  required?: boolean;
  default?: unknown;
}

function constructorToDescriptor(ctor: unknown): Omit<DocgenPropDescriptor, "name"> {
  if (ctor === String) return { kind: "string", rawType: "String" };
  if (ctor === Number) return { kind: "number", rawType: "Number" };
  if (ctor === Boolean) return { kind: "boolean", rawType: "Boolean" };
  if (ctor === Array) return { kind: "array", rawType: "Array" };
  if (ctor === Object) return { kind: "object", rawType: "Object" };
  if (ctor === Function) return { kind: "function", rawType: "Function" };
  if (ctor === Symbol) return { kind: "unknown", rawType: "Symbol" };
  return { kind: "unknown", rawType: typeof ctor === "function" ? ctor.name : String(ctor) };
}

function runtimePropToDescriptor(
  name: string,
  rawDef: unknown,
  ignoredProps: Set<string>,
): DocgenPropDescriptor {
  if (ignoredProps.has(name)) {
    return { name, kind: "unknown", internal: true };
  }

  if (rawDef === null || rawDef === undefined) {
    return { name, kind: "unknown", rawType: "unknown" };
  }

  if (Array.isArray(rawDef)) {
    const members = rawDef.map(constructorToDescriptor);
    if (members.length === 1) {
      return { name, ...members[0] };
    }
    return {
      name,
      kind: "union",
      unionMembers: members,
      rawType: members.map((m) => m.rawType).join(" | "),
    };
  }

  if (typeof rawDef === "function") {
    return { name, ...constructorToDescriptor(rawDef) };
  }

  if (typeof rawDef === "object") {
    const opt = rawDef as VueRuntimePropOption;
    let defaultValue: unknown;
    if (typeof opt.default === "function" && opt.type !== Function) {
      try {
        defaultValue = (opt.default as () => unknown)();
      } catch {
        defaultValue = undefined;
      }
    } else if (opt.default !== undefined && opt.type !== Function) {
      defaultValue = opt.default;
    }

    if (Array.isArray(opt.type)) {
      const members = opt.type.map(constructorToDescriptor);
      return {
        name,
        kind: members.length === 1 ? members[0].kind : "union",
        ...(members.length > 1 ? { unionMembers: members } : {}),
        required: Boolean(opt.required),
        defaultValue,
        rawType: members.map((m) => m.rawType).join(" | "),
      };
    }

    const base = opt.type ? constructorToDescriptor(opt.type) : { kind: "unknown" as const };
    return {
      name,
      ...base,
      required: Boolean(opt.required),
      defaultValue,
    };
  }

  return { name, kind: "unknown", rawType: String(rawDef) };
}

export interface VueRuntimeExtractorOptions {
  /** Prop names skipped during extraction (defaults to standard widget context props). */
  ignoreProps?: string[];
}

/**
 * Browser-safe runtime `PropsSchemaExtractor` for Vue components.
 * Inspects a component's runtime `props` object/array and maps it into JSON Schema
 * with degradation diagnostics for functions and unsupported types.
 *
 * Explicit `propsSchema` always overrides extracted output via `mergePropsSchemas()`.
 */
export function createVueRuntimePropsExtractor(
  options: VueRuntimeExtractorOptions = {},
): PropsSchemaExtractor<Component> {
  const ignoredProps = new Set<string>(
    options.ignoreProps ?? Array.from(DEFAULT_IGNORED_CONTEXT_PROPS),
  );

  return {
    framework: "vue-runtime",
    extractPropsSchema(component): PropsSchemaExtractionResult | null {
      if (!component || (typeof component !== "object" && typeof component !== "function")) {
        return null;
      }

      const comp = component as { name?: string; __name?: string; props?: unknown };
      const rawProps = comp.props;
      if (!rawProps) {
        return {
          schema: { type: "object", properties: {}, additionalProperties: false },
          diagnostics: [],
        };
      }

      const descriptors: DocgenPropDescriptor[] = [];

      if (Array.isArray(rawProps)) {
        for (const propName of rawProps) {
          if (typeof propName === "string") {
            descriptors.push(runtimePropToDescriptor(propName, undefined, ignoredProps));
          }
        }
      } else if (typeof rawProps === "object") {
        for (const [propName, propDef] of Object.entries(rawProps as Record<string, unknown>)) {
          descriptors.push(runtimePropToDescriptor(propName, propDef, ignoredProps));
        }
      }

      return docgenPropsToJsonSchema(descriptors, {
        title: comp.name ?? comp.__name,
      });
    },
  };
}

/**
 * Structural mirror of `vue-component-meta`'s `PropertyMetaSchema` & `PropertyMeta`
 * (verified against `vuejs/language-tools` v3.3.14). Keeping this structurally typed
 * lets `@jse/vue` stay browser-clean while integrating seamlessly with build-time
 * `vue-component-meta` checkers.
 */
export type VueComponentMetaSchema =
  | string
  | {
      /** Upstream vue-component-meta literal-union kind (mapped to product oneOf). */
      kind: "enum";
      type: string;
      schema?: VueComponentMetaSchema[];
    }
  | {
      kind: "literal";
      type: string;
      schema?: string;
    }
  | {
      kind: "array";
      type: string;
      schema?: VueComponentMetaSchema[];
    }
  | {
      kind: "object";
      type: string;
      schema?: Record<string, VueComponentMetaProperty>;
    }
  | {
      kind: "event";
      type: string;
      schema?: VueComponentMetaSchema[];
    };

export interface VueComponentMetaProperty {
  name: string;
  description?: string;
  type: string;
  required?: boolean;
  default?: string;
  global?: boolean;
  schema?: VueComponentMetaSchema;
}

function parseJsonLiteral(raw: string): unknown {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "null") return null;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}

function metaSchemaToDescriptor(
  schema: VueComponentMetaSchema | undefined,
  rawType: string,
): Omit<DocgenPropDescriptor, "name"> {
  if (!schema || typeof schema === "string") {
    const token = (schema ?? rawType).trim();
    if (token === "string") return { kind: "string", rawType: token };
    if (token === "number") return { kind: "number", rawType: token };
    if (token === "boolean") return { kind: "boolean", rawType: token };
    if (token.includes("=>") || token === "Function") return { kind: "function", rawType: token };
    if (token === "VNode" || token.includes("VNode")) return { kind: "slot", rawType: token };
    return { kind: "unknown", rawType: token };
  }

  switch (schema.kind) {
    case "event":
      return { kind: "function", rawType: schema.type };

    case "literal":
      return {
        kind: "oneOf",
        oneOfValues: [parseJsonLiteral(schema.schema ?? schema.type)],
        rawType: schema.type,
      };

    case "enum": {
      const items = (schema.schema ?? []).filter((item) => item !== "undefined");
      const literals: unknown[] = [];
      const members: Array<Omit<DocgenPropDescriptor, "name">> = [];

      for (const item of items) {
        if (typeof item === "string") {
          const trimmed = item.trim();
          if (trimmed === "string" || trimmed === "number" || trimmed === "boolean") {
            members.push({ kind: trimmed, rawType: trimmed });
          } else if (trimmed.includes("=>") || trimmed === "Function") {
            members.push({ kind: "function", rawType: trimmed });
          } else if (
            trimmed.startsWith('"') ||
            trimmed.startsWith("'") ||
            /^-?\d+(\.\d+)?$/.test(trimmed)
          ) {
            literals.push(parseJsonLiteral(trimmed));
          } else {
            members.push(metaSchemaToDescriptor(item, trimmed));
          }
        } else if (item.kind === "literal") {
          literals.push(parseJsonLiteral(item.schema ?? item.type));
        } else {
          members.push(metaSchemaToDescriptor(item, item.type));
        }
      }

      if (literals.length > 0 && members.length === 0) {
        return { kind: "oneOf", oneOfValues: literals, rawType: schema.type };
      }

      if (literals.length > 0) {
        members.push({ kind: "oneOf", oneOfValues: literals, rawType: schema.type });
      }

      return {
        kind: "union",
        unionMembers: members,
        rawType: schema.type,
      };
    }

    case "array": {
      const firstItem = schema.schema?.[0];
      return {
        kind: "array",
        items: firstItem ? metaSchemaToDescriptor(firstItem, schema.type) : undefined,
        rawType: schema.type,
      };
    }

    case "object": {
      const entries = Object.values(schema.schema ?? {});
      if (entries.length === 0) {
        return { kind: "object", rawType: schema.type };
      }
      return {
        kind: "object",
        properties: entries.map((child) => metaPropertyToDescriptor(child, new Set())),
        rawType: schema.type,
      };
    }
  }
}

function metaPropertyToDescriptor(
  prop: VueComponentMetaProperty,
  ignoredProps: Set<string>,
): DocgenPropDescriptor {
  if (prop.global || ignoredProps.has(prop.name)) {
    return { name: prop.name, kind: "unknown", rawType: prop.type, internal: true };
  }

  const base = metaSchemaToDescriptor(prop.schema, prop.type);
  const defaultValue = prop.default !== undefined ? parseJsonLiteral(prop.default) : undefined;

  return {
    name: prop.name,
    ...base,
    description: prop.description,
    required: prop.required,
    defaultValue,
  };
}

/**
 * Convert `vue-component-meta` (`checker.getComponentMeta(file).props`) into a
 * JSON Schema + structured diagnostics using `@jse/ui-schema`'s shared degradation rules.
 */
export function vueComponentMetaToPropsSchema(
  properties: VueComponentMetaProperty[],
  options?: { title?: string; description?: string; ignoreProps?: string[] },
): PropsSchemaExtractionResult {
  const ignoredProps = new Set<string>(
    options?.ignoreProps ?? Array.from(DEFAULT_IGNORED_CONTEXT_PROPS),
  );
  const descriptors = properties.map((prop) => metaPropertyToDescriptor(prop, ignoredProps));
  return docgenPropsToJsonSchema(descriptors, {
    title: options?.title,
    description: options?.description,
  });
}
