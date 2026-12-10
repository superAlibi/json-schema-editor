import { convertFieldType, deriveEditorFieldType } from "./oneOf.ts";
import type { EditorFieldType, JSONSchema, ObjectJSONSchema } from "./types.ts";

export type ResolveRootTypeControlOptions = {
  /** Same gate as property rows / `deriveEditorFieldType`. Default true. */
  enableEnumType?: boolean;
};

export type ResolveRootTypeControlResult = {
  schema: JSONSchema;
  rootType: EditorFieldType;
  /** True when `rootType` forced a `convertFieldType` against the input schema. */
  didConvert: boolean;
};

/**
 * Editor field type of the root schema (same rules as property type rows).
 */
export function getRootType(schema: JSONSchema, enableEnumType = true): EditorFieldType {
  return deriveEditorFieldType(schema, enableEnumType);
}

/**
 * Convert the root schema to `nextType` (delegates to `convertFieldType`).
 */
export function applyRootType(schema: JSONSchema, nextType: EditorFieldType): ObjectJSONSchema {
  return convertFieldType(schema, nextType);
}

/**
 * Reconcile a controlled `rootType` prop with a data `schema`.
 *
 * - `rootType` omitted → schema wins; return derived type.
 * - `rootType` set and matches derived → no convert.
 * - `rootType` set and differs → convert via `applyRootType`.
 */
export function resolveRootTypeControl(
  schema: JSONSchema,
  rootType: EditorFieldType | undefined,
  options: ResolveRootTypeControlOptions = {},
): ResolveRootTypeControlResult {
  const enableEnumType = options.enableEnumType ?? true;
  const derived = getRootType(schema, enableEnumType);

  if (rootType === undefined) {
    return { schema, rootType: derived, didConvert: false };
  }

  if (rootType === derived) {
    return { schema, rootType, didConvert: false };
  }

  return {
    schema: applyRootType(schema, rootType),
    rootType,
    didConvert: true,
  };
}
