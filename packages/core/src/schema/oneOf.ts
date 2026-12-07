import type {
  EditorFieldType,
  JSONSchema,
  ObjectJSONSchema,
  OneOfOption,
  OneOfValueType,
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

function hasCompetingTypeConstraints(schema: ObjectJSONSchema): boolean {
  for (const key of STRING_CONSTRAINT_KEYS) {
    if (schema[key] !== undefined) return true;
  }
  for (const key of NUMBER_CONSTRAINT_KEYS) {
    if (schema[key] !== undefined) return true;
  }
  return false;
}

function isConstBranch(schema: JSONSchema): schema is ObjectJSONSchema {
  return isObjectSchema(schema) && Object.hasOwn(schema, "const");
}

/**
 * Determine the visual editor field type for a schema node.
 * When `enableOneOfType` is true, dedicated choice schemas map to `"oneOf"`:
 * - `oneOf` branches with `const` (optionally `title` / `description` labels)
 * - legacy `enum` arrays (read-compat only; editor writes never emit `enum`)
 */
export function deriveEditorFieldType(schema: JSONSchema, enableOneOfType = true): EditorFieldType {
  if (!isObjectSchema(schema)) return "object";

  const rawType = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  const hasOneOfConsts =
    Array.isArray(schema.oneOf) && schema.oneOf.length >= 0 && schema.oneOf.every(isConstBranch);
  const hasLegacyEnum = Array.isArray(schema.enum);
  const isChoiceShape = hasOneOfConsts || hasLegacyEnum;

  if (enableOneOfType && isChoiceShape) {
    // Boolean restriction editors keep the boolean field editor.
    if (rawType === "boolean") return "boolean";
    if (rawType === undefined) return "oneOf";
    if (
      (rawType === "string" || rawType === "number" || rawType === "integer") &&
      !hasCompetingTypeConstraints(schema)
    ) {
      return "oneOf";
    }
  }

  return (rawType ?? "object") as SchemaType;
}

export function getOneOfValueType(schema: JSONSchema): OneOfValueType {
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

  const options = readOneOfOptions(schema);
  if (options.length === 0) return "string";
  const types = new Set(options.map((opt) => typeof opt.const));
  if (types.size === 1) {
    const only = [...types][0];
    if (only === "string") return "string";
    if (only === "number") {
      return options.every((opt) => Number.isInteger(opt.const)) ? "integer" : "number";
    }
    if (only === "boolean") return "boolean";
  }
  return "mixed";
}

/** Read labeled oneOf branches; falls back to legacy `enum` values as unlabeled consts. */
export function readOneOfOptions(schema: JSONSchema): OneOfOption[] {
  if (!isObjectSchema(schema)) return [];

  if (Array.isArray(schema.oneOf)) {
    const options: OneOfOption[] = [];
    for (const branch of schema.oneOf) {
      if (!isObjectSchema(branch) || !Object.hasOwn(branch, "const")) continue;
      options.push({
        const: branch.const,
        ...(branch.title !== undefined ? { title: branch.title } : {}),
        ...(branch.description !== undefined ? { description: branch.description } : {}),
      });
    }
    return options;
  }

  if (Array.isArray(schema.enum)) {
    return schema.enum.map((value) => ({
      const: value,
      title: String(value),
    }));
  }

  return [];
}

export function optionLabel(option: OneOfOption): string {
  if (option.title !== undefined && option.title !== "") return option.title;
  return String(option.const);
}

export function buildOneOfSchema(
  options: OneOfOption[],
  valueType: OneOfValueType,
  extras?: { description?: string },
): ObjectJSONSchema {
  const next: ObjectJSONSchema = {
    oneOf: options.map((option) => {
      const branch: ObjectJSONSchema = { const: option.const };
      const title = option.title ?? String(option.const);
      if (title !== "") branch.title = title;
      if (option.description) branch.description = option.description;
      return branch;
    }),
  };

  if (valueType !== "mixed") {
    next.type = valueType;
  }
  if (extras?.description) {
    next.description = extras.description;
  }
  return next;
}

/**
 * Convert an existing property schema when the user changes its type via TypeDropdown.
 * Dedicated choice mode always writes `oneOf` (never `enum`).
 */
export function convertFieldType(
  currentSchema: JSONSchema | undefined,
  nextType: EditorFieldType,
): ObjectJSONSchema {
  const description = isObjectSchema(currentSchema ?? false)
    ? (currentSchema as ObjectJSONSchema).description
    : undefined;

  if (nextType === "oneOf") {
    const prevObj = currentSchema && isObjectSchema(currentSchema) ? currentSchema : undefined;
    const prevType = prevObj
      ? Array.isArray(prevObj.type)
        ? prevObj.type[0]
        : prevObj.type
      : undefined;
    const previousOptions = prevObj ? readOneOfOptions(prevObj) : [];
    const baseType: OneOfValueType =
      prevType === "string" ||
      prevType === "number" ||
      prevType === "integer" ||
      prevType === "boolean"
        ? prevType
        : prevObj && prevObj.type === undefined && previousOptions.length > 0
          ? "mixed"
          : "string";

    return buildOneOfSchema(previousOptions, baseType, {
      ...(description ? { description } : {}),
    });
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

function coerceConst(raw: unknown, valueType: OneOfValueType): unknown | undefined {
  if (valueType === "string") return String(raw);
  if (valueType === "number" || valueType === "integer") {
    const n = Number(raw);
    if (Number.isNaN(n)) return undefined;
    return valueType === "integer" ? Math.trunc(n) : n;
  }
  if (valueType === "boolean") {
    if (typeof raw === "boolean") return raw;
    if (raw === "true") return true;
    if (raw === "false") return false;
    return undefined;
  }
  return raw;
}

/**
 * Deduplicate oneOf options by const value while preserving insertion order,
 * coercing consts to `valueType`, and keeping title/description labels.
 */
export function normalizeOneOfOptions(
  options: OneOfOption[],
  valueType: OneOfValueType = "mixed",
): OneOfOption[] {
  const seen = new Set<string>();
  const result: OneOfOption[] = [];

  for (const option of options) {
    const originalConst = option.const;
    const coerced = coerceConst(originalConst, valueType);
    if (coerced === undefined) continue;

    const key = `${typeof coerced}:${JSON.stringify(coerced)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const defaultTitleFromOriginal = String(originalConst);
    const title =
      option.title !== undefined && option.title !== "" && option.title !== defaultTitleFromOriginal
        ? option.title
        : String(coerced);
    result.push({
      const: coerced,
      ...(title !== "" ? { title } : {}),
      ...(option.description ? { description: option.description } : {}),
    });
  }

  return result;
}

/** Convenience helper: build labeled options from bare const values. */
export function valuesToOneOfOptions(values: unknown[]): OneOfOption[] {
  return values.map((value) => ({
    const: value,
    title: String(value),
  }));
}
