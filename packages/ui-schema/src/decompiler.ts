import type { JSONSchema, ObjectJSONSchema } from "@jse/core";
import type {
  ComponentDefinition,
  DocgenPropDescriptor,
  PropsSchemaDiagnostic,
  PropsSchemaExtractionResult,
  PropsSchemaExtractor,
} from "./types.js";

function isObjectSchema(schema: JSONSchema | undefined): schema is ObjectJSONSchema {
  return typeof schema === "object" && schema !== null;
}

function descriptorToPropertySchema(
  propName: string,
  descriptor: Omit<DocgenPropDescriptor, "name">,
  diagnostics: PropsSchemaDiagnostic[],
): ObjectJSONSchema | null {
  if (descriptor.internal) {
    diagnostics.push({
      propName,
      code: "skipped-internal",
      rawType: descriptor.rawType,
      message: `Skipped internal/runtime prop "${propName}".`,
    });
    return null;
  }

  const base: ObjectJSONSchema = {};
  if (descriptor.description) {
    base.description = descriptor.description;
  }
  if (descriptor.defaultValue !== undefined) {
    base.default = descriptor.defaultValue;
  }

  switch (descriptor.kind) {
    case "function":
      diagnostics.push({
        propName,
        code: "skipped-function",
        rawType: descriptor.rawType,
        message: `Function/callback prop "${propName}" cannot be represented as JSON data and was omitted.`,
      });
      return null;

    case "slot":
      diagnostics.push({
        propName,
        code: "skipped-slot",
        rawType: descriptor.rawType,
        message: `Slot/renderable prop "${propName}" cannot be represented as JSON data and was omitted.`,
      });
      return null;

    case "string":
      return { ...base, type: "string" };

    case "number":
      return { ...base, type: "number" };

    case "integer":
      return { ...base, type: "integer" };

    case "boolean":
      return { ...base, type: "boolean" };

    case "oneOf": {
      const values = descriptor.oneOfValues ?? [];
      if (values.length === 0) {
        diagnostics.push({
          propName,
          code: "opaque-type",
          rawType: descriptor.rawType,
          message: `oneOf prop "${propName}" had no statically resolvable literal values; degraded to string.`,
        });
        return { ...base, type: "string" };
      }
      const allStrings = values.every((v) => typeof v === "string");
      const allNumbers = values.every((v) => typeof v === "number");
      return {
        ...base,
        ...(allStrings ? { type: "string" } : allNumbers ? { type: "number" } : {}),
        oneOf: values.map((value) => ({
          const: value,
          title: String(value),
        })),
      };
    }

    case "array": {
      const itemSchema = descriptor.items
        ? descriptorToPropertySchema(`${propName}[]`, descriptor.items, diagnostics)
        : undefined;
      return {
        ...base,
        type: "array",
        ...(itemSchema ? { items: itemSchema } : {}),
      };
    }

    case "object": {
      if (descriptor.properties && descriptor.properties.length > 0) {
        const nested = docgenPropsToJsonSchema(descriptor.properties);
        diagnostics.push(...nested.diagnostics);
        return {
          ...base,
          ...nested.schema,
        };
      }
      return { ...base, type: "object", additionalProperties: true };
    }

    case "union": {
      const members = (descriptor.unionMembers ?? [])
        .map((member, index) =>
          descriptorToPropertySchema(`${propName}[${index}]`, member, diagnostics),
        )
        .filter((schema): schema is ObjectJSONSchema => schema !== null);

      if (members.length === 0) {
        diagnostics.push({
          propName,
          code: "union-degraded",
          rawType: descriptor.rawType,
          message: `Union prop "${propName}" had no JSON-compatible branches; degraded to unconstrained schema.`,
        });
        return {
          ...base,
          description:
            base.description ??
            (descriptor.rawType ? `Unmapped union type: ${descriptor.rawType}` : undefined),
        };
      }

      if (members.length === 1) {
        return { ...base, ...members[0] };
      }

      const allConstOneOf = members.every(
        (m) =>
          Array.isArray(m.oneOf) &&
          m.oneOf.every(
            (branch) => typeof branch === "object" && branch !== null && "const" in branch,
          ),
      );
      if (allConstOneOf) {
        const merged = members.flatMap((m) => (m.oneOf as ObjectJSONSchema[]) ?? []);
        return { ...base, oneOf: merged };
      }

      diagnostics.push({
        propName,
        code: "union-degraded",
        rawType: descriptor.rawType,
        message: `Mixed union prop "${propName}" emitted as oneOf with ${members.length} branches.`,
      });
      return {
        ...base,
        oneOf: members,
      };
    }

    default: {
      const isGenericLike = Boolean(descriptor.rawType && /<.*>/.test(descriptor.rawType));
      diagnostics.push({
        propName,
        code: isGenericLike ? "generic-erased" : "opaque-type",
        rawType: descriptor.rawType,
        message: `Type "${descriptor.rawType ?? "unknown"}" for prop "${propName}" cannot be statically mapped; degraded to unconstrained object/any.`,
      });
      return {
        ...base,
        ...(descriptor.rawType && !base.description
          ? { description: `Unmapped type: ${descriptor.rawType}` }
          : {}),
      };
    }
  }
}

/**
 * Convert normalized docgen prop descriptors (from `vue-component-meta`, `vue-docgen-api`,
 * `react-docgen`, `react-docgen-typescript`, or a runtime inspector) into a JSON Schema
 * with explicit degradation diagnostics for functions, slots, generics, and unions.
 */
export function docgenPropsToJsonSchema(
  props: DocgenPropDescriptor[],
  meta?: { title?: string; description?: string },
): PropsSchemaExtractionResult {
  const properties: Record<string, JSONSchema> = {};
  const required: string[] = [];
  const diagnostics: PropsSchemaDiagnostic[] = [];

  for (const prop of props) {
    const propSchema = descriptorToPropertySchema(prop.name, prop, diagnostics);
    if (!propSchema) continue;
    properties[prop.name] = propSchema;
    if (prop.required && prop.defaultValue === undefined) {
      required.push(prop.name);
    }
  }

  const schema: ObjectJSONSchema = {
    type: "object",
    ...(meta?.title ? { title: meta.title } : {}),
    ...(meta?.description ? { description: meta.description } : {}),
    properties,
    ...(required.length > 0 ? { required } : {}),
    additionalProperties: false,
  };

  return { schema, diagnostics };
}

/**
 * Merge an extracted `propsSchema` with an explicit hand-authored `propsSchema`.
 * Explicit declarations ALWAYS take precedence over extracted metadata.
 */
export function mergePropsSchemas(
  extracted: ObjectJSONSchema | undefined,
  explicit: ObjectJSONSchema | undefined,
): ObjectJSONSchema {
  if (!extracted && !explicit) {
    return { type: "object", properties: {} };
  }
  if (!extracted) {
    return structuredClone(explicit as ObjectJSONSchema);
  }
  if (!explicit) {
    return structuredClone(extracted);
  }

  const mergedProperties: Record<string, JSONSchema> = {};
  const extractedProps = extracted.properties ?? {};
  const explicitProps = explicit.properties ?? {};

  for (const [key, propSchema] of Object.entries(extractedProps)) {
    mergedProperties[key] = structuredClone(propSchema);
  }

  for (const [key, explicitProp] of Object.entries(explicitProps)) {
    const existing = mergedProperties[key];
    if (isObjectSchema(existing) && isObjectSchema(explicitProp)) {
      if (existing.type === "object" && explicitProp.type === "object") {
        mergedProperties[key] = mergePropsSchemas(existing, explicitProp);
      } else {
        mergedProperties[key] = {
          ...existing,
          ...structuredClone(explicitProp),
        };
      }
    } else {
      mergedProperties[key] = structuredClone(explicitProp);
    }
  }

  const requiredSet = new Set<string>([
    ...(extracted.required ?? []),
    ...(explicit.required ?? []),
  ]);

  return {
    ...structuredClone(extracted),
    ...structuredClone(explicit),
    type: "object",
    properties: mergedProperties,
    ...(requiredSet.size > 0 ? { required: Array.from(requiredSet) } : {}),
  };
}

/**
 * Resolve the effective `propsSchema` for a registered component:
 * merges optional extractor output with explicit `propsSchema`, where explicit always wins.
 */
export function resolveComponentPropsSchema<TComponent = unknown>(
  definition: ComponentDefinition<TComponent>,
  extractor?: PropsSchemaExtractor<TComponent>,
): PropsSchemaExtractionResult {
  const extractedResult = extractor?.extractPropsSchema(definition.component) ?? null;
  const merged = mergePropsSchemas(extractedResult?.schema, definition.propsSchema);
  return {
    schema: merged,
    diagnostics: extractedResult?.diagnostics ?? [],
  };
}
