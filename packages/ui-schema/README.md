# `@jse/ui-schema`

Framework-agnostic **UI Definition** layer: path-scoped `EditorUiSchema`, component registry with explicit `propsSchema`, theme presets, and decompilation helpers.

## Widget slots

| Slot / directive | Role |
| --- | --- |
| `keyInput` / `ui:keyWidget` | Property key create/rename |
| `titleInput` / `ui:titleWidget` | `schema.title` edit |
| `oneOfInput` / `ui:oneOfWidget` | Labeled Choice importer / editor |
| `typeSelector` / `ui:typeWidget` | Field type dropdown |

Contexts: `KeyInputContext`, `TitleInputContext`, `OneOfInputContext`, `TypeSelectorContext`.

`mergeEditorRegistries` skips `undefined` entries so empty shorthand slots do not wipe theme widgets (e.g. `@jse/vue-shadcn`).

See root [`README.md`](../../README.md) and [`docs/architecture.md`](../../docs/architecture.md).
