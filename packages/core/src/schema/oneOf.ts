import type {
  CombinatorKind,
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

const COMBINATOR_KEYS: CombinatorKind[] = ["anyOf", "oneOf", "allOf"];

export const DEFAULT_COMBINATOR_SCHEMAS: Record<CombinatorKind, ObjectJSONSchema> = {
  anyOf: { anyOf: [{ type: "string" }, { type: "number" }] },
  oneOf: { oneOf: [{ type: "string" }, { type: "number" }] },
  allOf: { allOf: [{ type: "object" }] },
};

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

/** True when every oneOf branch is a labeled/unlabeled const choice (product enum shape). */
export function isLabeledChoiceOneOf(schema: JSONSchema): boolean {
  if (!isObjectSchema(schema) || !Array.isArray(schema.oneOf)) return false;
  // Empty oneOf is treated as product enum shell (created by convert/create for "enum").
  if (schema.oneOf.length === 0) return true;
  return schema.oneOf.every(isConstBranch);
}

export function isAnyOfSchema(schema: JSONSchema): boolean {
  return isObjectSchema(schema) && Array.isArray(schema.anyOf);
}

export function isOneOfSchema(schema: JSONSchema): boolean {
  return isObjectSchema(schema) && Array.isArray(schema.oneOf);
}

export function isAllOfSchema(schema: JSONSchema): boolean {
  return isObjectSchema(schema) && Array.isArray(schema.allOf);
}

export function isCombinatorKind(type: EditorFieldType): type is CombinatorKind {
  return type === "oneOf" || type === "anyOf" || type === "allOf";
}

export function isRefSchema(schema: JSONSchema): boolean {
  return isObjectSchema(schema) && typeof schema.$ref === "string";
}

/**
 * Determine the visual editor field type for a schema node.
 *
 * Priority (jsonjoy-aligned for combinators / $ref):
 * 1. anyOf → "anyOf"
 * 2. allOf → "allOf"
 * 3. oneOf of const branches (or legacy `enum`) → "enum" when `enableEnumType`
 * 4. other oneOf → "oneOf" (true combinator)
 * 5. `$ref` → "ref"
 * 6. otherwise `type`
 */
export function deriveEditorFieldType(schema: JSONSchema, enableEnumType = true): EditorFieldType {
  if (!isObjectSchema(schema)) return "object";

  if (isAnyOfSchema(schema)) return "anyOf";
  if (isAllOfSchema(schema)) return "allOf";

  const rawType = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  const hasLegacyEnum = Array.isArray(schema.enum);
  const choiceOneOf = isLabeledChoiceOneOf(schema);

  if (enableEnumType && (choiceOneOf || hasLegacyEnum)) {
    // Boolean restriction editors keep the boolean field editor.
    if (rawType === "boolean") return "boolean";
    if (rawType === undefined) return "enum";
    if (
      (rawType === "string" || rawType === "number" || rawType === "integer") &&
      !hasCompetingTypeConstraints(schema)
    ) {
      return "enum";
    }
  }

  if (isOneOfSchema(schema) && !choiceOneOf) {
    return "oneOf";
  }

  if (isRefSchema(schema)) return "ref";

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
  extras?: { title?: string; description?: string },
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
  if (extras?.title) {
    next.title = extras.title;
  }
  if (extras?.description) {
    next.description = extras.description;
  }
  return next;
}

function stripCombinatorsAndType(
  schema: ObjectJSONSchema,
): Omit<ObjectJSONSchema, CombinatorKind | "type" | "enum"> {
  const {
    anyOf: _a,
    oneOf: _o,
    allOf: _al,
    type: _t,
    enum: _e,
    ...rest
  } = schema as ObjectJSONSchema & Record<CombinatorKind, JSONSchema[] | undefined>;
  return rest;
}

/**
 * Convert an existing property schema when the user changes its type via TypeDropdown.
 * - `"enum"` always writes labeled `oneOf` (never the `enum` keyword).
 * - `"oneOf"|"anyOf"|"allOf"` write jsonjoy-style combinator defaults.
 * - `"ref"` writes `{ $ref }` (preserving prior `$ref` when present).
 */
export function convertFieldType(
  currentSchema: JSONSchema | undefined,
  nextType: EditorFieldType,
): ObjectJSONSchema {
  const prevObj = currentSchema && isObjectSchema(currentSchema) ? currentSchema : undefined;
  const title = prevObj?.title;
  const description = prevObj?.description;
  const identityMeta = {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
  };

  if (nextType === "enum") {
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

    return buildOneOfSchema(previousOptions, baseType, identityMeta);
  }

  if (isCombinatorKind(nextType)) {
    const base = DEFAULT_COMBINATOR_SCHEMAS[nextType];
    return {
      ...base,
      ...identityMeta,
    };
  }

  if (nextType === "ref") {
    const prevRef = prevObj && typeof prevObj.$ref === "string" ? prevObj.$ref : "";
    return {
      $ref: prevRef,
      ...identityMeta,
    };
  }

  const next: ObjectJSONSchema = {
    type: nextType,
    ...identityMeta,
  };

  if (nextType === "array") {
    next.items = { type: "string" };
  }

  return next;
}

/** Replace the branch list for a combinator schema, clearing sibling combinators and `type`. */
export function setCombinatorBranches(
  schema: JSONSchema,
  combinator: CombinatorKind,
  branches: JSONSchema[],
): ObjectJSONSchema {
  const base = isObjectSchema(schema) ? stripCombinatorsAndType(schema) : {};
  return {
    ...base,
    [combinator]: branches,
  };
}

export function getCombinatorBranches(
  schema: JSONSchema,
  combinator: CombinatorKind,
): JSONSchema[] {
  if (!isObjectSchema(schema)) return [];
  const branches = schema[combinator];
  return Array.isArray(branches) ? branches : [];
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

export { COMBINATOR_KEYS };
