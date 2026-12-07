import { type ObjectJSONSchema, type SchemaValidator, validateJson } from "@jse/core";
import { resolveComponentPropsSchema } from "./decompiler.js";
import type {
  ComponentDefinition,
  ComponentKind,
  ComponentManifestItem,
  EditorRegistry,
  EditorUiSchema,
  PropsSchemaExtractor,
  UiSchemaValidationIssue,
} from "./types.js";
import { decompileUiSchemaToEntries } from "./uiSchema.js";

export interface ComponentRegistry<TComponent = unknown> {
  register(definition: ComponentDefinition<TComponent>): void;
  unregister(name: string): boolean;
  get(name: string): ComponentDefinition<TComponent> | undefined;
  list(kind?: ComponentKind): ComponentDefinition<TComponent>[];
  listBySlot(slot: string): ComponentDefinition<TComponent>[];
  /** Dynamically update a component's `propsSchema` (supports live meta-editing closed loop). */
  updatePropsSchema(name: string, propsSchema: ObjectJSONSchema): boolean;
  /** Compile registered components into the runtime `EditorRegistry` consumed by view packages. */
  toEditorRegistry(): EditorRegistry<TComponent>;
  /** Decompile registry into a pure-JSON manifest (safe to serialize, transmit, or inspect). */
  decompileToManifest(): ComponentManifestItem[];
  /** Validate a single widget's `ui:options` payload against its declared/extracted `propsSchema`. */
  validateOptions(
    componentName: string,
    options: Record<string, unknown> | undefined,
    validator?: SchemaValidator,
  ): ReturnType<typeof validateJson>;
  /** Validate every widget binding inside an `EditorUiSchema` against its component's `propsSchema`. */
  validateUiSchema(
    uiSchema: EditorUiSchema<TComponent>,
    validator?: SchemaValidator,
  ): UiSchemaValidationIssue[];
}

export function defineComponentDefinition<TComponent = unknown>(
  definition: ComponentDefinition<TComponent>,
): ComponentDefinition<TComponent> {
  return definition;
}

export interface CreateComponentRegistryOptions<TComponent = unknown> {
  initial?: ComponentDefinition<TComponent>[];
  extractor?: PropsSchemaExtractor<TComponent>;
}

/**
 * Component-as-Function Meta-Registry.
 * Every registered component is treated as a typed function whose input signature is
 * described by a JSON Schema (`propsSchema`), enabling self-describing UI Definition
 * editing, validation, and decompilation without coupling to any UI framework.
 */
export function createComponentRegistry<TComponent = unknown>(
  options: CreateComponentRegistryOptions<TComponent> = {},
): ComponentRegistry<TComponent> {
  const definitions = new Map<string, ComponentDefinition<TComponent>>();
  const extractor = options.extractor;

  const getEffectivePropsSchema = (def: ComponentDefinition<TComponent>): ObjectJSONSchema =>
    resolveComponentPropsSchema(def, extractor).schema;

  for (const def of options.initial ?? []) {
    definitions.set(def.name, { ...def });
  }

  return {
    register(definition) {
      definitions.set(definition.name, { ...definition });
    },

    unregister(name) {
      return definitions.delete(name);
    },

    get(name) {
      return definitions.get(name);
    },

    list(kind) {
      const all = Array.from(definitions.values());
      return kind ? all.filter((item) => item.kind === kind) : all;
    },

    listBySlot(slot) {
      return Array.from(definitions.values()).filter((item) => item.slot === slot);
    },

    updatePropsSchema(name, propsSchema) {
      const existing = definitions.get(name);
      if (!existing) return false;
      definitions.set(name, {
        ...existing,
        propsSchema: structuredClone(propsSchema),
      });
      return true;
    },

    toEditorRegistry() {
      const widgets: Record<string, TComponent> = {};
      const fields: Record<string, TComponent> = {};
      const templates: Record<string, TComponent> = {};

      for (const def of definitions.values()) {
        if (def.kind === "widget") {
          widgets[def.name] = def.component;
        } else if (def.kind === "field") {
          fields[def.name] = def.component;
        } else if (def.kind === "template") {
          templates[def.name] = def.component;
        }
      }

      return { widgets, fields, templates };
    },

    decompileToManifest() {
      return Array.from(definitions.values()).map((def) => ({
        name: def.name,
        kind: def.kind,
        ...(def.slot ? { slot: def.slot } : {}),
        ...(def.title ? { title: def.title } : {}),
        ...(def.description ? { description: def.description } : {}),
        propsSchema: getEffectivePropsSchema(def),
        ...(def.defaultOptions ? { defaultOptions: structuredClone(def.defaultOptions) } : {}),
      }));
    },

    validateOptions(componentName, rawOptions, validator) {
      const def = definitions.get(componentName);
      if (!def) {
        return {
          valid: false,
          errors: [
            {
              path: "/",
              message: `Component "${componentName}" is not registered.`,
            },
          ],
        };
      }
      const schema = getEffectivePropsSchema(def);
      const payload = { ...(def.defaultOptions ?? {}), ...(rawOptions ?? {}) };
      const serialized = JSON.stringify(payload, null, 2);
      return validator ? validator.validate(serialized, schema) : validateJson(serialized, schema);
    },

    validateUiSchema(uiSchema, validator) {
      const issues: UiSchemaValidationIssue[] = [];
      const entries = decompileUiSchemaToEntries(uiSchema);

      for (const entry of entries) {
        const refs = [
          entry.directives["ui:keyWidget"],
          entry.directives["ui:titleWidget"],
          entry.directives["ui:oneOfWidget"],
          entry.directives["ui:typeWidget"],
        ];

        for (const ref of refs) {
          if (typeof ref !== "string") continue;
          const result = this.validateOptions(ref, entry.directives["ui:options"], validator);
          if (!result.valid) {
            issues.push({
              path: entry.path,
              widgetName: ref,
              result,
            });
          }
        }
      }

      return issues;
    },
  };
}
