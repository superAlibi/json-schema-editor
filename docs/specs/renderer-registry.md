# Spec: Renderer Registry

Status: Active  
Related: [ADR-0001](../adr/0001-jsonforms-style-renderer-registry.md)

## Goal

Define how schema-editor UI pieces are registered and selected for a slot (and optional path). This repository edits **JSON Schema** only; it is not a Form UI Schema runtime.

## Product boundary

| In scope | Out of scope |
| --- | --- |
| JSON Schema visual editing / generation | Form UI Schema / form-control mapping product |
| Slots: `keyInput` \| `titleInput` \| `oneOfInput` \| `typeSelector` \| `field` | Path-level `editorUiSchema` / `ui:*` directives |
| Host-owned widget state + parameters; provide/inject render context | `UiSchemaEditor` / entry `propsSchema` meta-edit loop |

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
6. `EditorRenderContext` MUST NOT include a path-resolved UI-schema node (`uiNode` / path `ui:*`).

### Selection

7. The system MUST evaluate every entry's `tester(ctx)` and choose the maximum rank among results `>= 0`.
8. If multiple entries share the maximum rank, the system MUST prefer the **later** entry in the renderer list.
9. If no entry applies, dispatch MUST return `undefined` and the host MAY render a built-in fallback only if that fallback is itself registered as an entry (hosts SHOULD register defaults at low rank instead of hard-coding).
10. The system MUST NOT select renderers by forcing a name from path `ui:renderer`.

### Testers

11. The library MUST export:
    - `NOT_APPLICABLE = -1`
    - `rankWith(rank, ...predicates)`
    - `and` / `or` / `not`
    - `isSlot(slot)`
    - `fieldTypeIs(type)` / `schemaTypeIs(type)`
    - `schemaHasRef()`
    - `pathEndsWith(...segments)`
    - `always()`
12. Predicates returning false MUST make `rankWith` return `NOT_APPLICABLE`.
13. The library MUST NOT export path-UI helpers that only served `ui:options` / `ui:renderer` matching (`optionIs`, `uiRendererIs`, `resolveUiSchemaAtPath`, compile/decompile path UI entries).

### Rejected / removed models

14. The system MUST NOT expose path-level `editorUiSchema` / `ui:renderer` / `ui:options` / `ui:readonly` / `ui:placeholder` / `ui:classNames` / `ui:globalOptions` / `ui:hidePropertyMeta` / `"*"` wildcards on `JsonSchemaEditor` or `SchemaVisualEditor`.
15. The system MUST NOT support legacy RJSF-style `ui:keyWidget` / `ui:titleWidget` / `ui:oneOfWidget` / `ui:typeWidget`, nor `:components` / named widget-map registries as the extension API.
16. The system MUST NOT ship `UiSchemaEditor` / entry `propsSchema` meta-edit APIs in this repository.

### Vue host

17. `JsonSchemaEditor` MUST take `:renderers` (and theme `renderers`) rather than `:components` / `:registry` widget maps or `:editor-ui-schema`.
18. Default key/title/oneOf/type/field editors MUST be registered as entries (typically rank `1`) so custom entries can outrank them.
19. When rendering a selected entry, the Vue host SHOULD merge `entry.defaultOptions` into the component's `uiOptions` prop.
20. Custom slot components own their extra state; the editor MUST only provide/inject render context and MUST NOT proxy-manage host widget state.

## Scenarios

### Custom key catalog wins over default

Given default key renderer rank 1 and `dictKey` entry `rankWith(5, isSlot("keyInput"))` with `defaultOptions: { prefix: "biz_" }`  
When dispatching `{ slot: "keyInput", ... }`  
Then `dictKey` is selected and its `defaultOptions` are passed as `uiOptions`.

### Path-scoped override via tester (not path UI schema)

Given `rankWith(5, isSlot("keyInput"), pathEndsWith("country"))`  
When dispatching at path `["profile", "country"]`  
Then that entry is selected; at `["profile", "role"]` it is not.  
No path `editorUiSchema` is consulted.

### Theme then app override

Given theme title renderer rank 2 and app title renderer rank 2 appended later  
When both testers apply  
Then the app renderer wins (later at equal rank).

### Rejected: force via ui:renderer

Given any path tree with `"ui:renderer": "pillType"`  
When mounting `JsonSchemaEditor`  
Then there is no `:editor-ui-schema` prop and dispatch ignores such directives; selection is tester + rank only.
