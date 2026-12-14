import {
  deriveEditorFieldType,
  type EditorFieldType,
  type JSONSchema,
  asObjectSchema,
} from "@jse-editor/core";
import {
  type ComputedRef,
  computed,
  type MaybeRefOrGetter,
  toValue,
} from "vue";
import { useEditorRenderers } from "./useEditorRenderers.ts";
import { useSchemaStore } from "./useSchemaStore.ts";

/**
 * Reactive JSON Schema node at `path` (same as `store.getAtPath`, tracked via `store.schema`).
 */
export function useSchemaAtPath(
  path: MaybeRefOrGetter<readonly string[]>,
): ComputedRef<JSONSchema | undefined> {
  const store = useSchemaStore();
  return computed(() => {
    // Depend on the reactive snapshot so path reads update after commits.
    void store.schema.value;
    return store.getAtPath([...toValue(path)]);
  });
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
export function usePropertyNode(
  path: MaybeRefOrGetter<readonly string[]>,
): ComputedRef<PropertyNodeInfo> {
  const store = useSchemaStore();
  const registry = useEditorRenderers();

  return computed(() => {
    void store.schema.value;
    const fullPath = [...toValue(path)];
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
      ? deriveEditorFieldType(schema, registry.value.enableEnumType)
      : undefined;

    return {
      path: fullPath,
      name,
      schema,
      fieldType,
      required,
    };
  });
}
