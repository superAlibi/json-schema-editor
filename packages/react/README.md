# @jse/react (Reserved)

This directory is reserved for the future React 18/19 view adapter built on `@jse/core` and `@jse/ui-schema`.

Planned implementation highlights:
- Subscribe to `@jse/core`'s `SchemaStore` and `@jse/ui-schema`'s `UiSchemaStore` via `useSyncExternalStore(store.subscribe, store.getSnapshot)`.
- Provide `EditorRegistry`, `EditorUiSchema`, and `ComponentRegistry` through React Context using the shared `KeyInputContext`, `TitleInputContext`, `OneOfInputContext`, and `TypeSelectorContext` contracts from `@jse/ui-schema`.
- Optional build-time `PropsSchemaExtractor` adapter backed by `react-docgen-typescript` / `react-docgen` (falling back behind explicit `propsSchema`).
- Share the `--jse-*` CSS token contract and `EditorThemeClasses` / `EditorThemePreset` overrides.

See [`../../docs/architecture.md`](../../docs/architecture.md) for details.
