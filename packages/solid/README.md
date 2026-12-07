# @jse/solid (Reserved)

This directory is reserved for the future SolidJS view adapter built on `@jse/core` and `@jse/ui-schema`.

Planned implementation highlights:
- Subscribe to `@jse/core`'s `SchemaStore` and `@jse/ui-schema`'s `UiSchemaStore` via `createSignal` + `onCleanup(store.subscribe(...))`.
- Provide `EditorRegistry`, `EditorUiSchema`, and `ComponentRegistry` through Solid Context (`<Dynamic component={...} />`) using the shared `KeyInputContext / TitleInputContext`, `OneOfInputContext`, and `TypeSelectorContext` contracts from `@jse/ui-schema`.
- Optional build-time `PropsSchemaExtractor` adapter backed by the TypeScript Compiler API (aligned with `solid-component-meta` conventions, behind explicit `propsSchema`).
- Share the `--jse-*` CSS token contract and `EditorThemeClasses` / `EditorThemePreset` overrides.

See [`../../docs/architecture.md`](../../docs/architecture.md) for details.
