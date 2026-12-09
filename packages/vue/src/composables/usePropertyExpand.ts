import {
  type ComputedRef,
  computed,
  type InjectionKey,
  inject,
  type MaybeRefOrGetter,
  reactive,
  provide,
  toValue,
} from "vue";

export type PropertyExpandApi = {
  /** Whether the property body at `path` is expanded. */
  isExpanded(path: readonly string[]): boolean;
  setExpanded(path: readonly string[], value: boolean): void;
  toggle(path: readonly string[]): void;
  /** Stable map key for a property path (exported for hosts that store their own UI state). */
  pathKey(path: readonly string[]): string;
};

export const PropertyExpandKey: InjectionKey<PropertyExpandApi> = Symbol("JsePropertyExpand");

export function pathKey(path: readonly string[]): string {
  return path.join("\0");
}

function createPropertyExpandApi(): PropertyExpandApi {
  const expandedByPath = reactive<Record<string, boolean>>({});

  const api: PropertyExpandApi = {
    pathKey,
    isExpanded(path) {
      return Boolean(expandedByPath[pathKey(path)]);
    },
    setExpanded(path, value) {
      const key = pathKey(path);
      if (value) expandedByPath[key] = true;
      else delete expandedByPath[key];
    },
    toggle(path) {
      api.setExpanded(path, !api.isExpanded(path));
    },
  };

  return api;
}

/**
 * Provide a shared expand-state map for the current editor tree.
 * Reuses a parent map when already provided (so host panels can sit beside `SchemaVisualEditor`).
 */
export function providePropertyExpandState(): PropertyExpandApi {
  const parent = inject(PropertyExpandKey, undefined);
  if (parent) return parent;

  const api = createPropertyExpandApi();
  provide(PropertyExpandKey, api);
  return api;
}

export function useOptionalPropertyExpand(): PropertyExpandApi | undefined {
  return inject(PropertyExpandKey, undefined);
}

export function usePropertyExpand(): PropertyExpandApi {
  const api = inject(PropertyExpandKey);
  if (!api) {
    throw new Error(
      "usePropertyExpand() was called without a parent providing expand state. " +
        "Wrap with JsonSchemaEditor / SchemaVisualEditor, or call providePropertyExpandState().",
    );
  }
  return api;
}

/**
 * Reactive expand state for one property path.
 * Works inside the editor tree (after `providePropertyExpandState`).
 */
export function usePropertyExpanded(path: MaybeRefOrGetter<readonly string[]>): {
  expanded: ComputedRef<boolean>;
  setExpanded: (value: boolean) => void;
  toggle: () => void;
} {
  const api = usePropertyExpand();
  const expanded = computed(() => api.isExpanded(toValue(path)));
  return {
    expanded,
    setExpanded(value: boolean) {
      api.setExpanded(toValue(path), value);
    },
    toggle() {
      api.toggle(toValue(path));
    },
  };
}
