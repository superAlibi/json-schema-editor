import {
  type EditorFieldType,
  getRootType,
  type JSONSchema,
  resolveRootTypeControl,
  retainRootIdentity,
} from "@jse-editor/core";
import { onBeforeUnmount, type Ref, type WatchStopHandle, watch } from "vue";
import type { VueSchemaStore } from "./useSchemaStore.ts";

export type RootTypeControlEmit = {
  (event: "update:schema", schema: JSONSchema): void;
  (event: "update:rootType", rootType: EditorFieldType): void;
};

/**
 * Keep a Vue schema store aligned with controlled `schema` / `rootType` props
 * and mirror commits as `update:schema` + `update:rootType`.
 *
 * Root `title` / `description` props are intentionally NOT re-applied here —
 * they seed the store once at creation so the visual root meta UI can edit them.
 */
export function useRootTypeControl(options: {
  store: VueSchemaStore;
  schema: Ref<JSONSchema | undefined> | (() => JSONSchema | undefined);
  rootType: Ref<EditorFieldType | undefined> | (() => EditorFieldType | undefined);
  enableEnumType: Ref<boolean | undefined> | (() => boolean | undefined);
  emit: RootTypeControlEmit;
}): { stop: () => void } {
  const readSchema = () =>
    typeof options.schema === "function" ? options.schema() : options.schema.value;
  const readRootType = () =>
    typeof options.rootType === "function" ? options.rootType() : options.rootType.value;
  const readEnableEnum = () => {
    const value =
      typeof options.enableEnumType === "function"
        ? options.enableEnumType()
        : options.enableEnumType.value;
    return value ?? true;
  };

  let isUpdatingFromStore = false;
  let resetFlagTimer: ReturnType<typeof setTimeout> | null = null;
  const stops: WatchStopHandle[] = [];

  const syncSchemaProp = () => {
    if (isUpdatingFromStore) return;
    const schemaProp = readSchema();
    if (schemaProp === undefined) return;

    const resolved = resolveRootTypeControl(schemaProp, readRootType(), {
      enableEnumType: readEnableEnum(),
    });
    const next = retainRootIdentity(resolved.schema, options.store.schema.value);
    if (JSON.stringify(next) !== JSON.stringify(options.store.schema.value)) {
      options.store.replaceSchema(next);
    }
  };

  const syncRootTypeProp = () => {
    const rootType = readRootType();
    if (rootType === undefined) return;
    options.store.setRootType(rootType, { enableEnumType: readEnableEnum() });
  };

  stops.push(
    watch(
      () => readSchema(),
      () => syncSchemaProp(),
      { deep: true },
    ),
  );

  stops.push(
    watch(
      () => [readRootType(), readEnableEnum()] as const,
      () => syncRootTypeProp(),
    ),
  );

  stops.push(
    watch(
      () => options.store.schema.value,
      (next) => {
        isUpdatingFromStore = true;
        options.emit("update:schema", next);
        options.emit("update:rootType", getRootType(next, readEnableEnum()));
        if (resetFlagTimer) clearTimeout(resetFlagTimer);
        resetFlagTimer = setTimeout(() => {
          isUpdatingFromStore = false;
        }, 0);
      },
    ),
  );

  // Initial: schema + optional rootType (store may already be pre-resolved by caller).
  syncSchemaProp();
  syncRootTypeProp();

  const schemaProp = readSchema();
  const shouldBootstrapEmit =
    schemaProp !== undefined &&
    JSON.stringify(options.store.schema.value) !== JSON.stringify(schemaProp);
  if (shouldBootstrapEmit) {
    isUpdatingFromStore = true;
    options.emit("update:schema", options.store.schema.value);
    options.emit("update:rootType", getRootType(options.store.schema.value, readEnableEnum()));
    resetFlagTimer = setTimeout(() => {
      isUpdatingFromStore = false;
    }, 0);
  }

  const stop = () => {
    for (const s of stops) s();
    if (resetFlagTimer) clearTimeout(resetFlagTimer);
  };

  onBeforeUnmount(stop);

  return { stop };
}
