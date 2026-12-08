# @jse/solid (Reserved)

Future SolidJS view adapter on `@jse/core` + `@jse/ui-schema`.

Planned highlights:
- `createSignal` + `onCleanup(store.subscribe(...))` for stores.
- Provide renderer entries + `EditorUiSchema` through Solid Context; `<Dynamic>` for dispatched renderers.
- Optional build-time `PropsSchemaExtractor`, behind explicit `propsSchema`.
- Share `--jse-*` tokens and `EditorThemePreset.renderers`.

See [`../../docs/architecture.md`](../../docs/architecture.md) and [ADR-0001](../../docs/adr/0001-jsonforms-style-renderer-registry.md).
