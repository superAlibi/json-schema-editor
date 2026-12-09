import {
  createContext,
  createElement,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export type PropertyExpandApi = {
  /** Whether the property body at `path` is expanded. */
  isExpanded(path: readonly string[]): boolean;
  setExpanded(path: readonly string[], value: boolean): void;
  toggle(path: readonly string[]): void;
  /** Stable map key for a property path (exported for hosts that store their own UI state). */
  pathKey(path: readonly string[]): string;
  /** Subscribe to expand-map changes (for React external-store bridging). */
  subscribe(listener: () => void): () => void;
  getVersion(): number;
};

export const PropertyExpandContext = createContext<PropertyExpandApi | null>(null);

export function pathKey(path: readonly string[]): string {
  return path.join("\0");
}

function createPropertyExpandApi(): PropertyExpandApi {
  const expandedByPath: Record<string, boolean> = {};
  const listeners = new Set<() => void>();
  let version = 0;

  const notify = () => {
    version += 1;
    for (const listener of listeners) listener();
  };

  const api: PropertyExpandApi = {
    pathKey,
    isExpanded(path) {
      return Boolean(expandedByPath[pathKey(path)]);
    },
    setExpanded(path, value) {
      const key = pathKey(path);
      if (value) expandedByPath[key] = true;
      else delete expandedByPath[key];
      notify();
    },
    toggle(path) {
      api.setExpanded(path, !api.isExpanded(path));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getVersion() {
      return version;
    },
  };

  return api;
}

/**
 * Provide a shared expand-state map for the current editor tree.
 * Reuses a parent map when already provided (so host panels can sit beside `SchemaVisualEditor`).
 */
export function PropertyExpandProvider({ children }: { children: ReactNode }) {
  const parent = useContext(PropertyExpandContext);
  const [localApi] = useState(() => createPropertyExpandApi());
  const api = parent ?? localApi;
  return createElement(PropertyExpandContext.Provider, { value: api }, children);
}

export function useOptionalPropertyExpand(): PropertyExpandApi | undefined {
  return useContext(PropertyExpandContext) ?? undefined;
}

export function usePropertyExpand(): PropertyExpandApi {
  const api = useContext(PropertyExpandContext);
  if (!api) {
    throw new Error(
      "usePropertyExpand() was called without a parent providing expand state. " +
        "Wrap with JsonSchemaEditor / SchemaVisualEditor, or PropertyExpandProvider.",
    );
  }
  return api;
}

/**
 * Reactive expand state for one property path.
 * Works inside the editor tree (after `PropertyExpandProvider`).
 */
export function usePropertyExpanded(path: readonly string[]): {
  expanded: boolean;
  setExpanded: (value: boolean) => void;
  toggle: () => void;
} {
  const api = usePropertyExpand();
  useSyncExternalStore(api.subscribe, api.getVersion, api.getVersion);
  const expanded = api.isExpanded(path);
  const setExpanded = useCallback(
    (value: boolean) => {
      api.setExpanded(path, value);
    },
    [api, path],
  );
  const toggle = useCallback(() => {
    api.toggle(path);
  }, [api, path]);

  return useMemo(
    () => ({
      expanded,
      setExpanded,
      toggle,
    }),
    [expanded, setExpanded, toggle],
  );
}
