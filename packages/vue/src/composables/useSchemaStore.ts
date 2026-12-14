import {
  createSchemaStore,
  type JSONSchema,
  type SchemaStore,
  type SchemaStoreListener,
} from "@jse-editor/core";
import {
  type InjectionKey,
  inject,
  onScopeDispose,
  provide,
  type ShallowRef,
  shallowRef,
} from "vue";

export interface VueSchemaStore extends SchemaStore {
  /** Reactive shallowRef mirroring `store.getSnapshot()` without deep proxying. */
  schema: ShallowRef<JSONSchema>;
  /** Dispose the internal store subscription. */
  dispose(): void;
}

export const SchemaStoreKey: InjectionKey<VueSchemaStore> = Symbol("JseSchemaStore");

export function createVueSchemaStore(
  initialSchema: JSONSchema,
  onChange?: SchemaStoreListener,
): VueSchemaStore {
  const coreStore = createSchemaStore(initialSchema, onChange);
  const schema = shallowRef<JSONSchema>(coreStore.getSnapshot());
  const unsubscribe = coreStore.subscribe((next) => {
    schema.value = next;
  });

  onScopeDispose(() => {
    unsubscribe();
  });

  return {
    ...coreStore,
    schema,
    dispose: unsubscribe,
  };
}

export function provideSchemaStore(store: VueSchemaStore): void {
  provide(SchemaStoreKey, store);
}

export function useOptionalSchemaStore(): VueSchemaStore | undefined {
  return inject(SchemaStoreKey, undefined);
}

export function useSchemaStore(): VueSchemaStore {
  const store = inject(SchemaStoreKey);
  if (!store) {
    throw new Error(
      "useSchemaStore() was called without a parent providing SchemaStore. " +
        "Wrap your component tree with JsonSchemaEditor, SchemaVisualEditor, or call provideSchemaStore().",
    );
  }
  return store;
}
