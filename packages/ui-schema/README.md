# `@jse/ui-schema`

Framework-agnostic **UI Definition** layer: path-scoped `EditorUiSchema`, JSON Forms–style renderer registry (`tester` + `rank`), optional `propsSchema`, and theme presets.

## Renderer registry

Register `{ name, renderer, tester, propsSchema? }` entries. Dispatch picks the highest tester rank (`-1` = not applicable); ties prefer later entries. Force by name with `ui:renderer`.

See:

- [Usage guide](../../docs/usage.md)
- [ADR-0001](../../docs/adr/0001-jsonforms-style-renderer-registry.md)
- [Spec: renderer-registry](../../docs/specs/renderer-registry.md)

## UI schema directives

| Directive | Role |
| --- | --- |
| `ui:renderer` | Force renderer by `name` |
| `ui:options` | Options validated against entry `propsSchema` |
| `ui:readonly` / `ui:placeholder` / `ui:classNames` | Path UX overrides |
| `ui:hidePropertyMeta` | Hide built-in title/description controls |

Contexts: `KeyInputContext`, `TitleInputContext`, `OneOfInputContext`, `TypeSelectorContext`.
