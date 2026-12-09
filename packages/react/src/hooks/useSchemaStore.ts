import {
  createSchemaStore,
  type JSONSchema,
  type SchemaStore,
  type SchemaStoreListener,
} from "@jse/core";
import {
  createContext,
  createElement,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

export interface ReactSchemaStore extends SchemaStore {
  /** Dispose the internal store subscription used for React bridging. */
  dispose(): void;
}

export const SchemaStoreContext = createContext<ReactSchemaStore | null>(null);

export function createReactSchemaStore(
  initialSchema: JSONSchema,
  onChange?: SchemaStoreListener,
): ReactSchemaStore {
  const coreStore = createSchemaStore(initialSchema, onChange);
  return {
    ...coreStore,
    dispose() {
      /* no-op: callers unsubscribe via returned subscribe handles */
    },
  };
}

export function SchemaStoreProvider({
  store,
  children,
}: {
  store: ReactSchemaStore;
  children: ReactNode;
}) {
  return createElement(SchemaStoreContext.Provider, { value: store }, children);
}

export function useOptionalSchemaStore(): ReactSchemaStore | undefined {
  return useContext(SchemaStoreContext) ?? undefined;
}

export function useSchemaStore(): ReactSchemaStore {
  const store = useContext(SchemaStoreContext);
  if (!store) {
    throw new Error(
      "useSchemaStore() was called without a parent providing SchemaStore. " +
        "Wrap your component tree with JsonSchemaEditor, SchemaVisualEditor, or SchemaStoreProvider.",
    );
  }
  return store;
}

/** Subscribe to the store snapshot with `useSyncExternalStore`. */
export function useSchemaSnapshot(store?: ReactSchemaStore): JSONSchema {
  const injected = useOptionalSchemaStore();
  const resolved = store ?? injected;
  if (!resolved) {
    throw new Error(
      "useSchemaSnapshot() was called without a SchemaStore. " +
        "Pass a store or wrap with SchemaStoreProvider / JsonSchemaEditor.",
    );
  }
  return useSyncExternalStore(resolved.subscribe, resolved.getSnapshot, resolved.getSnapshot);
}

/**
 * Own a schema store for controlled `schema` / `onSchemaChange` components.
 * Keeps the store in sync with external `schema` props and mirrors store updates out.
 */
export function useControlledSchemaStore(
  schema: JSONSchema,
  onSchemaChange?: (next: JSONSchema) => void,
): ReactSchemaStore {
  const onChangeRef = useRef(onSchemaChange);
  onChangeRef.current = onSchemaChange;

  const updatingFromStore = useRef(false);

  const store = useMemo(
    () =>
      createReactSchemaStore(schema, (next) => {
        updatingFromStore.current = true;
        onChangeRef.current?.(next);
        queueMicrotask(() => {
          updatingFromStore.current = false;
        });
      }),
    // Intentionally create once; external schema syncs via effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    if (updatingFromStore.current) return;
    if (JSON.stringify(schema) !== JSON.stringify(store.getSnapshot())) {
      store.replaceSchema(schema);
    }
  }, [schema, store]);

  useEffect(() => () => store.dispose(), [store]);

  return store;
}
