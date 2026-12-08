# @jse/react (Reserved)

Future React 18/19 view adapter on `@jse/core` + `@jse/ui-schema`.

Planned highlights:
- `useSyncExternalStore` for `SchemaStore` / `UiSchemaStore`.
- Provide renderer entries + `EditorUiSchema` through React Context; dispatch via `dispatchRenderer` / `ui:renderer`.
- Optional build-time `PropsSchemaExtractor` (`react-docgen-typescript`), behind explicit `propsSchema`.
- Share `--jse-*` tokens and `EditorThemePreset.renderers`.

See [`../../docs/architecture.md`](../../docs/architecture.md) and [ADR-0001](../../docs/adr/0001-jsonforms-style-renderer-registry.md).
