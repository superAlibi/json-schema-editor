# @jse/solid (Reserved)

This directory is reserved for the future SolidJS view adapter built on `@jse/core`.

Planned implementation highlights:
- Subscribe to `@jse/core`'s `SchemaStore` via `createSignal` + `onCleanup(store.subscribe(...))`.
- Provide `keyInput` and `enumInput` extension points through Solid Context using the shared `KeyInputContext` and `EnumInputContext` types from `@jse/core`.
- Share the `--jse-*` CSS token contract and `EditorThemeClasses` slot overrides.

See [`../../docs/architecture.md`](../../docs/architecture.md) for details.
