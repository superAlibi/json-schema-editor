# @jse/react (Reserved)

This directory is reserved for the future React 18/19 view adapter built on `@jse/core`.

Planned implementation highlights:
- Subscribe to `@jse/core`'s `SchemaStore` via `useSyncExternalStore(store.subscribe, store.getSnapshot)`.
- Provide `keyInput` and `enumInput` extension points through React Context (`EditorComponentsProvider`) using the shared `KeyInputContext` and `EnumInputContext` types from `@jse/core`.
- Share the `--jse-*` CSS token contract and `EditorThemeClasses` slot overrides.

See [`../../docs/architecture.md`](../../docs/architecture.md) for details.
