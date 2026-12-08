import type { JSONSchema, NewField, ObjectJSONSchema, SchemaPropertyItem } from "./types.ts";
import { isBooleanSchema, isObjectSchema } from "./types.ts";

/** Deep-clone a schema into a plain JS object (free of any reactive proxies). */
export function cloneSchema<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

/**
 * Navigate to the parent object schema at the given property path.
 * Follows array `.items` automatically so nested fields inside array-of-objects work.
 */
export function navigateToPath(root: JSONSchema, path: string[]): ObjectJSONSchema | undefined {
  let current: JSONSchema = root;
  for (const segment of path) {
    if (!isObjectSchema(current) || !current.properties) return undefined;
    const next = current.properties[segment];
    if (next === undefined) return undefined;
    if (isObjectSchema(next) && next.type === "array" && next.items && isObjectSchema(next.items)) {
      current = next.items;
    } else {
      current = next;
    }
  }
  return isObjectSchema(current) ? current : undefined;
}

/**
 * Retrieve the sub-schema at a given property path (may be primitive, array, or object).
 */
export function getSubSchema(root: JSONSchema, path: string[]): JSONSchema | undefined {
  if (path.length === 0) return root;
  let current: JSONSchema = root;
  for (const segment of path) {
    if (!isObjectSchema(current) || !current.properties) return undefined;
    const next = current.properties[segment];
    if (next === undefined) return undefined;
    current = next;
  }
  return current;
}

export function getExistingKeysAtPath(root: JSONSchema, path: string[]): string[] {
  const target = path.length === 0 ? root : navigateToPath(root, path);
  if (!target || !isObjectSchema(target) || !target.properties) return [];
  return Object.keys(target.properties);
}

/** Immutably set a property schema at `path > propertyName`. */
export function setDeep(
  root: JSONSchema,
  path: string[],
  propertyName: string,
  propertySchema: JSONSchema,
): JSONSchema {
  const newRoot = cloneSchema(root);
  const parent = path.length === 0 ? newRoot : navigateToPath(newRoot, path);

  if (!parent || !isObjectSchema(parent)) return newRoot;
  if (!parent.properties) parent.properties = {};
  parent.properties[propertyName] = cloneSchema(propertySchema);
  return newRoot;
}

/** Immutably delete a property at `path > propertyName` and prune `required`. */
export function deleteDeep(root: JSONSchema, path: string[], propertyName: string): JSONSchema {
  const newRoot = cloneSchema(root);
  const parent = path.length === 0 ? newRoot : navigateToPath(newRoot, path);

  if (!parent || !isObjectSchema(parent) || !parent.properties) return newRoot;

  const { [propertyName]: _, ...rest } = parent.properties;
  parent.properties = rest;

  if (parent.required) {
    parent.required = parent.required.filter((name) => name !== propertyName);
  }
  return newRoot;
}

/**
 * Immutably rename a property while preserving key order.
 * Protects against silent overwrite: if `newName` already exists at `path`,
 * returns `{ schema: root, renamed: false }`.
 */
export function renameDeepSafe(
  root: JSONSchema,
  path: string[],
  oldName: string,
  newName: string,
): { schema: JSONSchema; renamed: boolean } {
  const trimmed = newName.trim();
  if (!trimmed || trimmed === oldName) {
    return { schema: root, renamed: false };
  }

  const newRoot = cloneSchema(root);
  const parent = path.length === 0 ? newRoot : navigateToPath(newRoot, path);

  if (!parent || !isObjectSchema(parent) || !parent.properties) {
    return { schema: root, renamed: false };
  }

  if (!(oldName in parent.properties)) {
    return { schema: root, renamed: false };
  }

  if (trimmed in parent.properties) {
    return { schema: root, renamed: false };
  }

  const newProps: Record<string, JSONSchema> = {};
  for (const [key, value] of Object.entries(parent.properties)) {
    newProps[key === oldName ? trimmed : key] = value;
  }
  parent.properties = newProps;

  if (parent.required) {
    parent.required = parent.required.map((name) => (name === oldName ? trimmed : name));
  }

  return { schema: newRoot, renamed: true };
}

/** Immutably rename a property (returns updated schema, unchanged on collision). */
export function renameDeep(
  root: JSONSchema,
  path: string[],
  oldName: string,
  newName: string,
): JSONSchema {
  return renameDeepSafe(root, path, oldName, newName).schema;
}

/** Immutably set the required status of a property. */
export function setRequiredDeep(
  root: JSONSchema,
  path: string[],
  propertyName: string,
  required: boolean,
): JSONSchema {
  const newRoot = cloneSchema(root);
  const parent = path.length === 0 ? newRoot : navigateToPath(newRoot, path);

  if (!parent || !isObjectSchema(parent)) return newRoot;
  if (!parent.required) parent.required = [];

  if (required) {
    if (!parent.required.includes(propertyName)) {
      parent.required.push(propertyName);
    }
  } else {
    parent.required = parent.required.filter((name) => name !== propertyName);
  }
  return newRoot;
}

/** Build an ObjectJSONSchema for a newly added field (enum choice, combinators, integer…). */
export function createFieldSchema(field: NewField): ObjectJSONSchema {
  const {
    type,
    title,
    description,
    validation,
    additionalProperties,
    oneOfOptions,
    oneOfValueType,
    ref,
  } = field;
  const meta = {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
  };

  if (type === "enum") {
    const valueType = oneOfValueType ?? "string";
    const options = oneOfOptions ?? [];
    const schema: ObjectJSONSchema = {
      ...(valueType === "mixed" ? {} : { type: valueType }),
      ...meta,
      ...(validation ?? {}),
      oneOf: options.map((option) => {
        const branch: ObjectJSONSchema = { const: option.const };
        const optionTitle = option.title ?? String(option.const);
        if (optionTitle !== "") branch.title = optionTitle;
        if (option.description) branch.description = option.description;
        return branch;
      }),
    };
    return schema;
  }

  if (type === "oneOf" || type === "anyOf" || type === "allOf") {
    if (validation && typeof validation === "object") {
      return {
        ...validation,
        ...meta,
      };
    }
    const defaults =
      type === "allOf"
        ? { allOf: [{ type: "object" as const }] }
        : { [type]: [{ type: "string" as const }, { type: "number" as const }] };
    return {
      ...defaults,
      ...meta,
    };
  }

  if (type === "ref") {
    return {
      $ref: ref ?? "",
      ...meta,
    };
  }

  return {
    type,
    ...meta,
    ...(validation ?? {}),
    ...(type === "array" && !validation?.items ? { items: { type: "string" } } : {}),
    ...(additionalProperties === false ? { additionalProperties } : {}),
  };
}

/** Validate a JSON property key (allows non-empty strings including kebab-case, dots, colons). */
export function validateFieldName(name: string): boolean {
  return name.trim().length > 0;
}

export function getSchemaProperties(schema: JSONSchema): SchemaPropertyItem[] {
  if (!isObjectSchema(schema) || !schema.properties) return [];

  const required = schema.required || [];
  return Object.entries(schema.properties).map(([name, propSchema]) => ({
    name,
    schema: propSchema,
    required: required.includes(name),
  }));
}

export function getArrayItemsSchema(schema: JSONSchema): JSONSchema | null {
  if (isBooleanSchema(schema)) return null;
  if (schema.type !== "array") return null;
  return schema.items || null;
}
