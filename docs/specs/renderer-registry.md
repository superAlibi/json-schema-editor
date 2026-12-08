# Spec: Renderer Registry

Status: Active  
Related: [ADR-0001](../adr/0001-jsonforms-style-renderer-registry.md)

## Goal

Define how schema-editor UI pieces are registered and selected at a path.

## Terms

- **Renderer**: framework component that edits one editor concern.
- **Slot**: concern kind — `keyInput` | `titleInput` | `oneOfInput` | `typeSelector` | `field`.
- **Tester**: `(ctx) => number`; `-1` means not applicable.
- **Entry**: `{ name, renderer, tester, propsSchema?, defaultOptions?, title?, description? }`.

## Requirements

### Registration

1. The system MUST accept an ordered list of `EditorRendererEntry` values as the renderer set.
2. Theme presets MUST contribute via `renderers` arrays merged left-to-right (later entries appended after earlier ones).
3. Each entry MUST have a unique `name` within a registry used for manifest / forced selection; duplicate names MUST make the later entry win for `get(name)` and `ui:renderer` forcing.
4. An entry MAY declare `propsSchema` describing its `ui:options`. When present, `validateOptions(name, options)` MUST validate against that schema.

### Context

5. Dispatch MUST receive `EditorRenderContext` with at least:
   - `slot`
   - `path: string[]`
   - `schema: JSONSchema`
   - optional `fieldType`, `uiNode`, `mode`
6. `uiNode` MUST be the effective path-resolved `EditorUiSchema` directives for `path`.

### Selection

7. If `uiNode["ui:renderer"]` is a string, the system MUST select the entry with that `name` when present, ignoring testers.
8. Otherwise the system MUST evaluate every entry's `tester(ctx)` and choose the maximum rank among results `>= 0`.
9. If multiple entries share the maximum rank, the system MUST prefer the **later** entry in the renderer list.
10. If no entry applies, dispatch MUST return `undefined` and the host MAY render a built-in fallback only if that fallback is itself registered as an entry (hosts SHOULD register defaults at low rank instead of hard-coding).

### Testers

11. The library MUST export:
    - `NOT_APPLICABLE = -1`
    - `rankWith(rank, ...predicates)`
    - `and` / `or` / `not`
    - `isSlot(slot)`
    - `fieldTypeIs(type)` / `schemaTypeIs(type)`
    - `optionIs(key, value?)` (matches `uiNode["ui:options"]`)
    - `uiRendererIs(name)` (true when forced name matches — mainly for tests)
    - `pathEndsWith(...segments)`
12. Predicates returning false MUST make `rankWith` return `NOT_APPLICABLE`.

### UI Schema directives

13. Path UI schema MUST support:
    - `ui:renderer?: string` — force entry by name
    - `ui:options?: object`
    - `ui:readonly?: boolean`
    - `ui:placeholder?: string`
    - `ui:classNames?: string`
    - `ui:globalOptions?: object`
    - `ui:hidePropertyMeta?: boolean`
14. The system MUST NOT support `ui:keyWidget` / `ui:titleWidget` / `ui:oneOfWidget` / `ui:typeWidget`.

### Vue host

15. `JsonSchemaEditor` MUST take `:renderers` (and theme `renderers`) rather than `:components` / `:registry` widget maps.
16. Default key/title/oneOf/type/field editors MUST be registered as entries (typically rank `1`) so custom entries can outrank them.

## Scenarios

### Custom key catalog wins over default

Given default key renderer rank 1 and `dictKey` entry `rankWith(5, isSlot("keyInput"))`  
When dispatching `{ slot: "keyInput", ... }`  
Then `dictKey` is selected.

### Forced renderer

Given `ui:renderer: "pillType"` at path  
When dispatching typeSelector  
Then `pillType` is selected even if another tester scores higher.

### Theme then app override

Given theme title renderer rank 2 and app title renderer rank 2 appended later  
When both testers apply  
Then the app renderer wins (later at equal rank).
