import { z } from "zod";

export const simpleTypes = [
  "string",
  "number",
  "integer",
  "boolean",
  "object",
  "array",
  "null",
] as const;

export const baseSchema = z.object({
  $id: z.string().optional(),
  $schema: z.string().optional(),
  $ref: z.string().optional(),
  $anchor: z.string().optional(),
  $dynamicRef: z.string().optional(),
  $dynamicAnchor: z.string().optional(),
  $vocabulary: z.record(z.string(), z.boolean()).optional(),
  $comment: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  default: z.unknown().optional(),
  deprecated: z.boolean().optional(),
  readOnly: z.boolean().optional(),
  writeOnly: z.boolean().optional(),
  examples: z.array(z.unknown()).optional(),
  type: z.union([z.enum(simpleTypes), z.array(z.enum(simpleTypes))]).optional(),

  // String validations
  minLength: z.number().int().min(0).optional(),
  maxLength: z.number().int().min(0).optional(),
  pattern: z.string().optional(),
  format: z.string().optional(),
  contentMediaType: z.string().optional(),
  contentEncoding: z.string().optional(),

  // Number validations
  multipleOf: z.number().positive().optional(),
  minimum: z.number().optional(),
  maximum: z.number().optional(),
  exclusiveMinimum: z.number().optional(),
  exclusiveMaximum: z.number().optional(),

  // Array validations
  minItems: z.number().int().min(0).optional(),
  maxItems: z.number().int().min(0).optional(),
  uniqueItems: z.boolean().optional(),
  minContains: z.number().int().min(0).optional(),
  maxContains: z.number().int().min(0).optional(),

  // Object validations
  required: z.array(z.string()).optional(),
  minProperties: z.number().int().min(0).optional(),
  maxProperties: z.number().int().min(0).optional(),
  dependentRequired: z.record(z.string(), z.array(z.string())).optional(),

  // Value validations
  const: z.unknown().optional(),
  enum: z.array(z.unknown()).optional(),
});

export type JSONSchema =
  | boolean
  | (z.infer<typeof baseSchema> & {
      $defs?: Record<string, JSONSchema>;
      contentSchema?: JSONSchema;
      items?: JSONSchema;
      prefixItems?: JSONSchema[];
      contains?: JSONSchema;
      unevaluatedItems?: JSONSchema;
      properties?: Record<string, JSONSchema>;
      patternProperties?: Record<string, JSONSchema>;
      additionalProperties?: JSONSchema | boolean;
      propertyNames?: JSONSchema;
      dependentSchemas?: Record<string, JSONSchema>;
      unevaluatedProperties?: JSONSchema;
      allOf?: JSONSchema[];
      anyOf?: JSONSchema[];
      oneOf?: JSONSchema[];
      not?: JSONSchema;
      if?: JSONSchema;
      then?: JSONSchema;
      else?: JSONSchema;
    });

export const jsonSchemaType: z.ZodType<JSONSchema> = z.lazy(() =>
  z.union([
    baseSchema.extend({
      $defs: z.record(z.string(), jsonSchemaType).optional(),
      contentSchema: jsonSchemaType.optional(),
      items: jsonSchemaType.optional(),
      prefixItems: z.array(jsonSchemaType).optional(),
      contains: jsonSchemaType.optional(),
      unevaluatedItems: jsonSchemaType.optional(),
      properties: z.record(z.string(), jsonSchemaType).optional(),
      patternProperties: z.record(z.string(), jsonSchemaType).optional(),
      additionalProperties: z.union([jsonSchemaType, z.boolean()]).optional(),
      propertyNames: jsonSchemaType.optional(),
      dependentSchemas: z.record(z.string(), jsonSchemaType).optional(),
      unevaluatedProperties: jsonSchemaType.optional(),
      allOf: z.array(jsonSchemaType).optional(),
      anyOf: z.array(jsonSchemaType).optional(),
      oneOf: z.array(jsonSchemaType).optional(),
      not: jsonSchemaType.optional(),
      if: jsonSchemaType.optional(),
      // biome-ignore lint/suspicious/noThenProperty: required by JSON Schema specification
      then: jsonSchemaType.optional(),
      else: jsonSchemaType.optional(),
    }),
    z.boolean(),
  ]),
);

export type SchemaType = (typeof simpleTypes)[number];

/**
 * Field type choices exposed by visual editor controls.
 * - `"enum"`: product enumeration → labeled `oneOf` of `{ const, title?, description? }`
 * - `"oneOf" | "anyOf" | "allOf"`: true JSON Schema combinators (jsonjoy-builder style)
 * - `"ref"`: `$ref` pointer (jsonjoy-builder style)
 */
export type EditorFieldType = SchemaType | "enum" | "oneOf" | "anyOf" | "allOf" | "ref";

/** Canonical order for type pickers (Add Field / TypeDropdown). */
export const ALL_EDITOR_FIELD_TYPES: readonly EditorFieldType[] = [
  "string",
  "number",
  "integer",
  "boolean",
  "enum",
  "object",
  "array",
  "null",
  "oneOf",
  "anyOf",
  "allOf",
  "ref",
] as const;

export type CombinatorKind = "oneOf" | "anyOf" | "allOf";

export type OneOfValueType = "string" | "number" | "integer" | "boolean" | "mixed";

/** Gate which editor field types appear in selectors. Default = all enabled. */
export interface FieldTypeGateOptions {
  /** When false, hides product `"enum"` (legacy flag; prefer `disabledFieldTypes`). Default true. */
  enableEnumType?: boolean;
  /** Explicitly disable these types. Unlisted types stay enabled. Default `[]`. */
  disabledFieldTypes?: readonly EditorFieldType[];
}

export interface ListEditorFieldTypesOptions extends FieldTypeGateOptions {
  /** Include `"null"` (TypeDropdown). Default true. */
  includeNull?: boolean;
}

/** Whether a type should appear in selectors given gate options. */
export function isEditorFieldTypeEnabled(
  type: EditorFieldType,
  options: FieldTypeGateOptions = {},
): boolean {
  if (options.disabledFieldTypes?.includes(type)) return false;
  if (type === "enum" && options.enableEnumType === false) return false;
  return true;
}

/** Ordered list of enabled editor field types for pickers. */
export function listEditorFieldTypes(
  options: ListEditorFieldTypesOptions = {},
): EditorFieldType[] {
  const includeNull = options.includeNull ?? true;
  return ALL_EDITOR_FIELD_TYPES.filter((type) => {
    if (type === "null" && !includeNull) return false;
    return isEditorFieldTypeEnabled(type, options);
  });
}

/** Labeled const branch used by the product enum (choice) editor path. */
export interface OneOfOption {
  const: unknown;
  title?: string;
  description?: string;
}

export interface NewField {
  name: string;
  type: EditorFieldType;
  /** Human-readable schema title (form label). */
  title?: string;
  description?: string;
  required?: boolean;
  validation?: ObjectJSONSchema;
  additionalProperties?: boolean;
  /** Initial labeled options when creating an enum (choice) field (defaults to []). */
  oneOfOptions?: OneOfOption[];
  /** Underlying value type when creating an enum (choice) field (defaults to "string"). */
  oneOfValueType?: OneOfValueType;
  /** `$ref` URI when creating a `"ref"` field (defaults to empty string). */
  ref?: string;
}

export interface SchemaPropertyItem {
  name: string;
  schema: JSONSchema;
  required: boolean;
}

export type ObjectJSONSchema = Exclude<JSONSchema, boolean>;

export function isBooleanSchema(schema: JSONSchema): schema is boolean {
  return typeof schema === "boolean";
}

export function isObjectSchema(schema: JSONSchema): schema is ObjectJSONSchema {
  return !isBooleanSchema(schema) && typeof schema === "object" && schema !== null;
}

export function asObjectSchema(schema: JSONSchema): ObjectJSONSchema {
  return isObjectSchema(schema) ? schema : { type: "null" };
}

export function getSchemaDescription(schema: JSONSchema): string {
  return isObjectSchema(schema) ? schema.description || "" : "";
}

export function getSchemaTitle(schema: JSONSchema): string {
  return isObjectSchema(schema) ? schema.title || "" : "";
}

export function withObjectSchema<T>(
  schema: JSONSchema,
  fn: (schema: ObjectJSONSchema) => T,
  defaultValue: T,
): T {
  return isObjectSchema(schema) ? fn(schema) : defaultValue;
}
