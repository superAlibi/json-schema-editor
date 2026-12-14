import {
  asObjectSchema,
  deriveEditorFieldType,
  type EditorFieldType,
  type JSONSchema,
} from "@jse-editor/core";
import { useMemo } from "react";
import { useEditorRenderers } from "./useEditorRenderers.ts";
import { useSchemaSnapshot, useSchemaStore } from "./useSchemaStore.ts";

/**
 * Reactive JSON Schema node at `path` (same as `store.getAtPath`, tracked via store snapshot).
 */
export function useSchemaAtPath(path: readonly string[]): JSONSchema | undefined {
  const store = useSchemaStore();
  const snapshot = useSchemaSnapshot(store);
  return useMemo(() => {
    void snapshot;
    return store.getAtPath([...path]);
  }, [store, snapshot, path]);
}

export type PropertyNodeInfo = {
  /** Full property path including the property name. */
  path: string[];
  /** Last path segment (property key), or `undefined` for the root (`[]`). */
  name: string | undefined;
  /** Schema at `path`. */
  schema: JSONSchema | undefined;
  /** Derived editor field type when schema exists. */
  fieldType: EditorFieldType | undefined;
  /** Whether this property is listed in the parent object's `required`. */
  required: boolean;
};

/**
 * Minimal path-level lookup: schema node + derived field type + required flag.
 * Intended for host tooling / custom chrome that needs "what's at this level?".
 */
export function usePropertyNode(path: readonly string[]): PropertyNodeInfo {
  const store = useSchemaStore();
  const snapshot = useSchemaSnapshot(store);
  const registry = useEditorRenderers();

  return useMemo(() => {
    void snapshot;
    const fullPath = [...path];
    const schema = store.getAtPath(fullPath);
    const name = fullPath.length > 0 ? fullPath[fullPath.length - 1] : undefined;
    const parentPath = fullPath.slice(0, -1);
    const parent = fullPath.length > 0 ? store.getAtPath(parentPath) : undefined;
    const requiredList =
      parent && typeof parent === "object" && !Array.isArray(parent)
        ? (asObjectSchema(parent).required ?? [])
        : [];
    const required = Boolean(name && requiredList.includes(name));
    const fieldType = schema
      ? deriveEditorFieldType(schema, registry.enableEnumType)
      : undefined;

    return {
      path: fullPath,
      name,
      schema,
      fieldType,
      required,
    };
  }, [store, snapshot, path, registry.enableEnumType]);
}
