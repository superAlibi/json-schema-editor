import { convertFieldType, deriveEditorFieldType } from "./oneOf.ts";
import {
  asObjectSchema,
  type EditorFieldType,
  getSchemaDescription,
  getSchemaTitle,
  type JSONSchema,
  type ObjectJSONSchema,
} from "./types.ts";

export type ResolveRootTypeControlOptions = {
  /** Same gate as property rows / `deriveEditorFieldType`. Default true. */
  enableEnumType?: boolean;
  /**
   * Initial root `schema.title` seed (host prop).
   * Frameworks SHOULD apply this only when creating the store, not on every schema sync,
   * so the visual root meta UI remains editable afterward.
   * `undefined` leaves the schema value alone; `""` (or whitespace) clears it.
   */
  title?: string;
  /**
   * Initial root `schema.description` seed (host prop).
   * Same one-shot seeding rules as `title`.
   */
  description?: string;
};

export type ResolveRootTypeControlResult = {
  schema: JSONSchema;
  rootType: EditorFieldType;
  /** True when `rootType` forced a `convertFieldType` against the input schema. */
  didConvert: boolean;
  /** True when title/description seeds changed the schema. */
  didApplyIdentity: boolean;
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
 * Apply root identity keyword seeds onto a schema.
 * Omitted keys are left untouched; empty/whitespace strings clear the keyword.
 * Intended for one-shot initialization from host props (not continuous control).
 */
export function applyRootIdentity(
  schema: JSONSchema,
  identity: { title?: string; description?: string },
): ObjectJSONSchema {
  const base = asObjectSchema(schema);
  const next: ObjectJSONSchema = { ...base };
  let changed = false;

  if (identity.title !== undefined) {
    const trimmed = identity.title.trim();
    if (trimmed) {
      if (next.title !== trimmed) {
        next.title = trimmed;
        changed = true;
      }
    } else if (next.title !== undefined) {
      delete next.title;
      changed = true;
    }
  }

  if (identity.description !== undefined) {
    const trimmed = identity.description.trim();
    if (trimmed) {
      if (next.description !== trimmed) {
        next.description = trimmed;
        changed = true;
      }
    } else if (next.description !== undefined) {
      delete next.description;
      changed = true;
    }
  }

  return changed ? next : base;
}

/**
 * When syncing an incoming schema, keep root title/description already present on
 * `current` if the incoming schema omits them (covers one-shot prop seeds before
 * the host has round-tripped `update:schema`).
 */
export function retainRootIdentity(
  incoming: JSONSchema,
  current: JSONSchema,
): ObjectJSONSchema {
  return applyRootIdentity(incoming, {
    title: getSchemaTitle(incoming) || getSchemaTitle(current) || undefined,
    description: getSchemaDescription(incoming) || getSchemaDescription(current) || undefined,
  });
}

/**
 * Reconcile controlled `rootType` (and optional identity seeds) with a data `schema`.
 *
 * - `rootType` omitted → schema wins for type; return derived type.
 * - `rootType` set and matches derived → no convert.
 * - `rootType` set and differs → convert via `applyRootType`.
 * - Optional `title` / `description` seeds are then written via `applyRootIdentity`
 *   (callers should pass them only for store initialization).
 */
export function resolveRootTypeControl(
  schema: JSONSchema,
  rootType: EditorFieldType | undefined,
  options: ResolveRootTypeControlOptions = {},
): ResolveRootTypeControlResult {
  const enableEnumType = options.enableEnumType ?? true;
  const derived = getRootType(schema, enableEnumType);

  let nextSchema: JSONSchema = schema;
  let resolvedType = derived;
  let didConvert = false;

  if (rootType !== undefined) {
    resolvedType = rootType;
    if (rootType !== derived) {
      nextSchema = applyRootType(schema, rootType);
      didConvert = true;
    }
  }

  const withIdentity = applyRootIdentity(nextSchema, {
    title: options.title,
    description: options.description,
  });
  const didApplyIdentity =
    JSON.stringify(withIdentity) !== JSON.stringify(asObjectSchema(nextSchema));

  return {
    schema: withIdentity,
    rootType: resolvedType,
    didConvert,
    didApplyIdentity,
  };
}
