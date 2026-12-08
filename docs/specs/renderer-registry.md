# Spec: Renderer Registry

Status: Active  
Related: [ADR-0001](../adr/0001-jsonforms-style-renderer-registry.md)

## Goal

Define how schema-editor UI pieces are registered and selected for a slot (and optional path).

## Terms

- **Renderer**: framework component that edits one editor concern.
- **Slot**: concern kind — `keyInput` | `titleInput` | `oneOfInput` | `typeSelector` | `field`.
- **Tester**: `(ctx) => number`; `-1` means not applicable.
- **Entry**: `{ name, renderer, tester, defaultOptions?, title?, description? }`.

## Requirements

### Registration

1. The system MUST accept an ordered list of `EditorRendererEntry` values as the renderer set.
2. Theme presets MUST contribute via `renderers` arrays merged left-to-right (later entries appended after earlier ones).
3. Each entry SHOULD have a unique `name` within a registry; duplicate names MUST make the later entry win for `get(name)`.
4. Host-owned widget parameters travel via entry `defaultOptions` / component props (passed through as `uiOptions` at render time). The library MUST NOT require a path-level `EditorUiSchema` or meta-edit a `propsSchema` on entries.

### Context

5. Dispatch MUST receive `EditorRenderContext` with at least:
   - `slot`
   - `path: string[]`
   - `schema: JSONSchema`
   - optional `fieldType`, `mode`

### Selection

6. The system MUST evaluate every entry's `tester(ctx)` and choose the maximum rank among results `>= 0`.
7. If multiple entries share the maximum rank, the system MUST prefer the **later** entry in the renderer list.
8. If no entry applies, dispatch MUST return `undefined` and the host MAY render a built-in fallback only if that fallback is itself registered as an entry (hosts SHOULD register defaults at low rank instead of hard-coding).

### Testers

9. The library MUST export:
    - `NOT_APPLICABLE = -1`
    - `rankWith(rank, ...predicates)`
    - `and` / `or` / `not`
    - `isSlot(slot)`
    - `fieldTypeIs(type)` / `schemaTypeIs(type)`
    - `schemaHasRef()`
    - `pathEndsWith(...segments)`
    - `always()`
10. Predicates returning false MUST make `rankWith` return `NOT_APPLICABLE`.

### Path EditorUiSchema (removed)

11. The system MUST NOT expose path-level `editorUiSchema` / `ui:renderer` / `ui:options` / related path directives on `JsonSchemaEditor`.
12. The system MUST NOT support legacy `ui:keyWidget` / `ui:titleWidget` / `ui:oneOfWidget` / `ui:typeWidget`.

### Vue host

13. `JsonSchemaEditor` MUST take `:renderers` (and theme `renderers`) rather than `:components` / `:registry` widget maps or `:editor-ui-schema`.
14. Default key/title/oneOf/type/field editors MUST be registered as entries (typically rank `1`) so custom entries can outrank them.
15. When rendering a selected entry, the Vue host SHOULD merge `entry.defaultOptions` into the component's `uiOptions` prop.

## Scenarios

### Custom key catalog wins over default

Given default key renderer rank 1 and `dictKey` entry `rankWith(5, isSlot("keyInput"))`  
When dispatching `{ slot: "keyInput", ... }`  
Then `dictKey` is selected and its `defaultOptions` are passed as `uiOptions`.

### Path-scoped override via tester

Given `rankWith(5, isSlot("keyInput"), pathEndsWith("country"))`  
When dispatching at path `["profile", "country"]`  
Then that entry is selected; at `["profile", "role"]` it is not.

### Theme then app override

Given theme title renderer rank 2 and app title renderer rank 2 appended later  
When both testers apply  
Then the app renderer wins (later at equal rank).
