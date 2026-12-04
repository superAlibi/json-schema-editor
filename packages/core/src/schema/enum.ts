import type {
  EditorFieldType,
  EnumValueType,
  JSONSchema,
  ObjectJSONSchema,
  SchemaType,
} from "./types.ts";
import { isObjectSchema } from "./types.ts";

const STRING_CONSTRAINT_KEYS = ["minLength", "maxLength", "pattern", "format"] as const;
const NUMBER_CONSTRAINT_KEYS = [
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "multipleOf",
] as const;

function hasNonEnumTypeConstraints(schema: ObjectJSONSchema): boolean {
  for (const key of STRING_CONSTRAINT_KEYS) {
    if (schema[key] !== undefined) return true;
  }
  for (const key of NUMBER_CONSTRAINT_KEYS) {
    if (schema[key] !== undefined) return true;
  }
  return false;
}

/**
 * Determine the visual editor field type for a schema node.
 * When `enableEnumType` is true, schemas using `enum` (without competing
 * string/number constraints, or without a declared `type`) map to `"enum"`.
 */
export function deriveEditorFieldType(schema: JSONSchema, enableEnumType = true): EditorFieldType {
  if (!isObjectSchema(schema)) return "object";

  const hasEnum = Array.isArray(schema.enum);
  const rawType = Array.isArray(schema.type) ? schema.type[0] : schema.type;

  if (enableEnumType && hasEnum) {
    if (rawType === undefined) return "enum";
    if (
      (rawType === "string" || rawType === "number" || rawType === "integer") &&
      !hasNonEnumTypeConstraints(schema)
    ) {
      return "enum";
    }
  }

  return (rawType ?? "object") as SchemaType;
}

export function getEnumValueType(schema: JSONSchema): EnumValueType {
  if (!isObjectSchema(schema)) return "string";
  const rawType = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  if (
    rawType === "string" ||
    rawType === "number" ||
    rawType === "integer" ||
    rawType === "boolean"
  ) {
    return rawType;
  }
  return "mixed";
}

/**
 * Convert an existing property schema when the user changes its type via TypeDropdown.
 */
export function convertFieldType(
  currentSchema: JSONSchema | undefined,
  nextType: EditorFieldType,
): ObjectJSONSchema {
  const description = isObjectSchema(currentSchema ?? false)
    ? (currentSchema as ObjectJSONSchema).description
    : undefined;

  if (nextType === "enum") {
    const prevObj = currentSchema && isObjectSchema(currentSchema) ? currentSchema : undefined;
    const prevType = prevObj
      ? Array.isArray(prevObj.type)
        ? prevObj.type[0]
        : prevObj.type
      : undefined;
    const baseType: SchemaType | undefined =
      prevType === "string" || prevType === "number" || prevType === "integer"
        ? prevType
        : prevObj && prevObj.type === undefined && Array.isArray(prevObj.enum)
          ? undefined
          : "string";

    const next: ObjectJSONSchema = {
      ...(baseType ? { type: baseType } : {}),
      ...(description ? { description } : {}),
      enum: prevObj && Array.isArray(prevObj.enum) ? [...prevObj.enum] : [],
    };
    return next;
  }

  const next: ObjectJSONSchema = {
    type: nextType,
    ...(description ? { description } : {}),
  };

  if (nextType === "array") {
    next.items = { type: "string" };
  }

  return next;
}

/**
 * Deduplicate enum values while preserving insertion order and coercing
 * numeric types when appropriate.
 */
export function normalizeEnumValues(
  values: unknown[],
  valueType: EnumValueType = "mixed",
): unknown[] {
  const seen = new Set<string>();
  const result: unknown[] = [];

  for (const raw of values) {
    let val: unknown = raw;
    if (valueType === "string") {
      val = String(raw);
    } else if (valueType === "number" || valueType === "integer") {
      const n = Number(raw);
      if (Number.isNaN(n)) continue;
      val = valueType === "integer" ? Math.trunc(n) : n;
    } else if (valueType === "boolean") {
      if (typeof raw === "boolean") {
        val = raw;
      } else if (raw === "true") {
        val = true;
      } else if (raw === "false") {
        val = false;
      } else {
        continue;
      }
    }

    const key = `${typeof val}:${JSON.stringify(val)}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(val);
    }
  }

  return result;
}
