# `@jse/ui-schema`

Framework-agnostic **editor UI** layer: path-scoped `EditorUiSchema`, JSON Forms–style renderer registry (`tester` + `rank`), and theme presets.

This package is for **schema-editor** extension points — not a Form UI Schema / business-form product.

## Renderer registry

Register `{ name, renderer, tester, defaultOptions? }` entries. Dispatch picks the highest tester rank (`-1` = not applicable); ties prefer later entries. Force by name with `ui:renderer`.

Host-owned widget parameters travel via `ui:options` / component props. The library provide/injects render context only.

See:

- [Usage guide](../../docs/usage.md)
- [ADR-0001](../../docs/adr/0001-jsonforms-style-renderer-registry.md)
- [Spec: renderer-registry](../../docs/specs/renderer-registry.md)

## UI schema directives

| Directive | Role |
| --- | --- |
| `ui:renderer` | Force renderer by `name` |
| `ui:options` | Options passed to the component (host-written) |
| `ui:readonly` / `ui:placeholder` / `ui:classNames` | Path UX overrides |
| `ui:hidePropertyMeta` | Hide built-in title/description controls |

Contexts: `KeyInputContext`, `TitleInputContext`, `OneOfInputContext`, `TypeSelectorContext`.
