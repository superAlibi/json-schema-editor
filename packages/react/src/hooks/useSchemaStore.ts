import {
  createSchemaStore,
  type EditorFieldType,
  getRootType,
  type JSONSchema,
  resolveRootTypeControl,
  retainRootIdentity,
  type SchemaStore,
  type SchemaStoreListener,
} from "@jse-editor/core";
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

export type ControlledSchemaStoreOptions = {
  rootType?: EditorFieldType;
  /** One-shot root title seed — applied only when creating the store. */
  title?: string;
  /** One-shot root description seed — applied only when creating the store. */
  description?: string;
  enableEnumType?: boolean;
  onSchemaChange?: (next: JSONSchema) => void;
  onRootTypeChange?: (rootType: EditorFieldType) => void;
};

/**
 * Own a schema store for controlled `schema` / `rootType` components.
 * Keeps the store in sync with external props and mirrors store updates out.
 * `title` / `description` seed the initial snapshot only (root meta UI edits afterward).
 */
export function useControlledSchemaStore(
  schema: JSONSchema,
  onSchemaChangeOrOptions?: ((next: JSONSchema) => void) | ControlledSchemaStoreOptions,
): ReactSchemaStore {
  const options: ControlledSchemaStoreOptions =
    typeof onSchemaChangeOrOptions === "function"
      ? { onSchemaChange: onSchemaChangeOrOptions }
      : (onSchemaChangeOrOptions ?? {});

  const onChangeRef = useRef(options.onSchemaChange);
  onChangeRef.current = options.onSchemaChange;
  const onRootTypeChangeRef = useRef(options.onRootTypeChange);
  onRootTypeChangeRef.current = options.onRootTypeChange;
  const enableEnumType = options.enableEnumType ?? true;
  const enableEnumTypeRef = useRef(enableEnumType);
  enableEnumTypeRef.current = enableEnumType;
  const rootType = options.rootType;

  const updatingFromStore = useRef(false);

  // First-render resolution only (includes optional title/description seeds).
  const initialResolvedRef = useRef(
    resolveRootTypeControl(schema, rootType, {
      enableEnumType,
      title: options.title,
      description: options.description,
    }),
  );

  const store = useMemo(
    () =>
      createReactSchemaStore(initialResolvedRef.current.schema, (next) => {
        updatingFromStore.current = true;
        onChangeRef.current?.(next);
        onRootTypeChangeRef.current?.(getRootType(next, enableEnumTypeRef.current));
        queueMicrotask(() => {
          updatingFromStore.current = false;
        });
      }),
    [],
  );

  // Mirror an already-converted initial store when the host schema prop still disagrees.
  const bootstrapped = useRef(false);
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    if (!initialResolvedRef.current.didConvert && !initialResolvedRef.current.didApplyIdentity) {
      return;
    }
    updatingFromStore.current = true;
    onChangeRef.current?.(store.getSnapshot());
    onRootTypeChangeRef.current?.(getRootType(store.getSnapshot(), enableEnumTypeRef.current));
    queueMicrotask(() => {
      updatingFromStore.current = false;
    });
  }, [store]);

  useEffect(() => {
    if (updatingFromStore.current) return;
    // Do not re-seed title/description props; retain store identity if schema omits them.
    const resolved = resolveRootTypeControl(schema, rootType, { enableEnumType });
    const next = retainRootIdentity(resolved.schema, store.getSnapshot());
    if (JSON.stringify(next) !== JSON.stringify(store.getSnapshot())) {
      store.replaceSchema(next);
    }
  }, [schema, rootType, enableEnumType, store]);

  useEffect(() => () => store.dispose(), [store]);

  return store;
}
