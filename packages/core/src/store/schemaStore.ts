import {
  cloneSchema,
  createFieldSchema,
  deleteDeep,
  getExistingKeysAtPath,
  getSubSchema,
  renameDeepSafe,
  setDeep,
  setRequiredDeep,
} from "../schema/operations.ts";
import { applyRootType, getRootType } from "../schema/rootType.ts";
import type { EditorFieldType, JSONSchema, NewField } from "../schema/types.ts";

export type SchemaStoreListener = (schema: JSONSchema) => void;

export interface SchemaStoreOptions {
  /** Optional legacy callback invoked on every committed change (in addition to subscribers). */
  onChange?: SchemaStoreListener;
  /** Maximum commits allowed per macrotask batch before dropping updates (default: 10). */
  maxCommitsPerBatch?: number;
}

export interface SchemaStore {
  /** Current plain-object schema snapshot (suitable for useSyncExternalStore / shallowRef / signals). */
  getSnapshot(): JSONSchema;

  /** Subscribe to schema updates; returns an unsubscribe function. */
  subscribe(listener: SchemaStoreListener): () => void;

  /** Get a nested sub-schema at the given property path. */
  getAtPath(path: string[]): JSONSchema | undefined;

  /** Get existing property keys of the object schema at `path`. */
  getExistingKeys(path: string[]): string[];

  /** Replace the property schema at `path > propertyName` with a new value. */
  updateProperty(path: string[], propertyName: string, propertySchema: JSONSchema): void;

  /** Delete a property at `path > propertyName`. */
  deleteProperty(path: string[], propertyName: string): void;

  /** Rename a property at `path` while preserving order. Returns false on empty/duplicate key. */
  renameProperty(path: string[], oldName: string, newName: string): boolean;

  /** Set the required status of a property at `path > propertyName`. */
  setPropertyRequired(path: string[], propertyName: string, required: boolean): void;

  /** Add a new field at `path`. Returns false if key is empty or already exists. */
  addProperty(path: string[], field: NewField): boolean;

  /** Replace the entire schema (for reset, inference, or direct JSON source edits). */
  replaceSchema(newSchema: JSONSchema): void;

  /**
   * Convert the root schema to `nextType` when the derived root type would change.
   * Uses the same convert rules as property type rows (`applyRootType`).
   */
  setRootType(nextType: EditorFieldType, options?: { enableEnumType?: boolean }): void;
}

/**
 * Create a framework-agnostic observable JSON Schema store.
 * Preserves upstream's anti-loop invariants: immutable plain clones,
 * re-entrance guard, and per-macrotask commit rate limiting.
 */
export function createSchemaStore(
  initialSchema: JSONSchema,
  options?: SchemaStoreOptions | SchemaStoreListener,
): SchemaStore {
  const opts: SchemaStoreOptions =
    typeof options === "function" ? { onChange: options } : (options ?? {});
  const maxCommitsPerBatch = opts.maxCommitsPerBatch ?? 10;

  let snapshot: JSONSchema = cloneSchema(initialSchema);
  const listeners = new Set<SchemaStoreListener>();
  if (opts.onChange) {
    listeners.add(opts.onChange);
  }

  let commitCount = 0;
  let batchScheduled = false;
  let isUpdating = false;

  function resetCommitCount(): void {
    commitCount = 0;
    batchScheduled = false;
  }

  function commit(newSchema: JSONSchema): void {
    if (isUpdating) return;

    if (!batchScheduled) {
      batchScheduled = true;
      setTimeout(resetCommitCount, 0);
    }

    commitCount++;
    if (commitCount > maxCommitsPerBatch) {
      if (typeof console !== "undefined") {
        console.warn("[SchemaStore] commit rate limit reached — dropping update to prevent loop");
      }
      return;
    }

    isUpdating = true;
    try {
      snapshot = newSchema;
      for (const listener of listeners) {
        listener(newSchema);
      }
    } finally {
      isUpdating = false;
    }
  }

  return {
    getSnapshot(): JSONSchema {
      return snapshot;
    },

    subscribe(listener: SchemaStoreListener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    getAtPath(path: string[]): JSONSchema | undefined {
      return getSubSchema(snapshot, path);
    },

    getExistingKeys(path: string[]): string[] {
      return getExistingKeysAtPath(snapshot, path);
    },

    updateProperty(path: string[], propertyName: string, propertySchema: JSONSchema): void {
      commit(setDeep(snapshot, path, propertyName, propertySchema));
    },

    deleteProperty(path: string[], propertyName: string): void {
      commit(deleteDeep(snapshot, path, propertyName));
    },

    renameProperty(path: string[], oldName: string, newName: string): boolean {
      const { schema: next, renamed } = renameDeepSafe(snapshot, path, oldName, newName);
      if (!renamed) return false;
      commit(next);
      return true;
    },

    setPropertyRequired(path: string[], propertyName: string, required: boolean): void {
      commit(setRequiredDeep(snapshot, path, propertyName, required));
    },

    addProperty(path: string[], field: NewField): boolean {
      const trimmedName = field.name.trim();
      if (!trimmedName) return false;
      const existing = getExistingKeysAtPath(snapshot, path);
      if (existing.includes(trimmedName)) return false;

      const fieldSchema = createFieldSchema({ ...field, name: trimmedName });
      let next = setDeep(snapshot, path, trimmedName, fieldSchema);
      if (field.required) {
        next = setRequiredDeep(next, path, trimmedName, true);
      }
      commit(next);
      return true;
    },

    replaceSchema(newSchema: JSONSchema): void {
      commit(cloneSchema(newSchema));
    },

    setRootType(nextType: EditorFieldType, options?: { enableEnumType?: boolean }): void {
      const enableEnumType = options?.enableEnumType ?? true;
      if (getRootType(snapshot, enableEnumType) === nextType) return;
      commit(cloneSchema(applyRootType(snapshot, nextType)));
    },
  };
}
