# Spec: Renderer Registry

Status: Active  
Related: [ADR-0001](../adr/0001-jsonforms-style-renderer-registry.md), [ADR-0002](../adr/0002-property-slot-hierarchy-and-type-panels.md), [ADR-0007](../adr/0007-no-official-themes-keep-ui-schema.md), [ADR-0008](../adr/0008-framework-bindings-no-builtin-ui.md)

## Goal

Define how schema-editor UI pieces are registered and selected for a slot (and optional path). This repository edits **JSON Schema** only; it is not a Form UI Schema runtime.

## Product boundary

| In scope | Out of scope |
| --- | --- |
| JSON Schema visual editing / generation | Form UI Schema / form-control mapping product |
| Slots: `label` → children (incl. `expandSymbol`); sibling `typePanel` → control children (e.g. `stringFormat`) | Path-level `editorUiSchema` / `ui:*`; former nested `oneOfInput` |
| Host-owned widget state + parameters; provide/inject render context | `UiSchemaEditor` / entry `propsSchema` meta-edit loop |
| Appearance via renderer set packages (`@jse-editor/vue-nuxt`, `@jse-editor/react-shadcn`) and/or host `renderers` (ADR-0007 / ADR-0008) | Built-in UI kit inside `@jse-editor/vue` / `@jse-editor/react`; legacy key/title-only theme packs |

## Terms

- **Renderer**: framework component that edits one editor concern.
- **Slot**: concern kind — `label` | `expandSymbol` | `keyInput` | `titleInput` | `typeSelector` | `requiredToggle` | `deleteButton` | `typePanel` | `stringFormat`.
- **label**: optional parent that replaces the **entire** property-row chrome **including the expand symbol**. When a custom `label` wins, `LABEL_CHILD_SLOTS` (incl. `expandSymbol`) are not dispatched; the custom label receives `expanded` / `canExpand` / `onToggleExpand` on `PropertyLabelContext` if it still needs expand UX.
- **expandSymbol**: expand/collapse control; dispatched only when no custom `label` is active. Props: `ExpandSymbolContext` (`expanded`, `canExpand`, `onToggle`, …).
- **typePanel**: expanded body for a property's current `fieldType` (any editor type — string, enum, oneOf, …).
- **stringFormat**: control slot composed inside the default string `typePanel`; writes schema `format`. Listed in `STRING_PANEL_CHILD_SLOTS`.
- **Tester**: `(ctx) => number`; `-1` means not applicable.
- **Entry**: `{ name, renderer, tester, defaultOptions?, title?, description? }`.

## Requirements

### Registration

1. The system MUST accept an ordered list of `EditorRendererEntry` values as the renderer set.
2. If a host-supplied preset (optional convenience bundling tokens/classes/`renderers`) is accepted, its `renderers` MUST be merged left-to-right (later entries appended after earlier ones). First-party **renderer sets** (`@jse-editor/vue-nuxt`, `@jse-editor/react-shadcn`) MAY supply rank-1 defaults; legacy key/title-only theme packs MUST NOT be revived (ADR-0007 / ADR-0008).
3. Each entry SHOULD have a unique `name` within a registry; duplicate names MUST make the later entry win for `get(name)`.
4. Host-owned widget parameters travel via entry `defaultOptions` / component props (passed through as `uiOptions` at render time). The library MUST NOT require a path-level `EditorUiSchema` or meta-edit a `propsSchema` on entries.
4a. `@jse-editor/ui-schema` MUST remain a **separate** package and the home of registry/slot contract types and testers; it is NOT a theme package. It MUST NOT be merged into `@jse-editor/core` (ADR-0007; product confirmed). Any future merge MUST supersede ADR-0007 first.

### Context

5. Dispatch MUST receive `EditorRenderContext` with at least:
   - `slot`
   - `path: string[]`
   - `schema: JSONSchema`
   - optional `fieldType`, `mode`
6. `EditorRenderContext` MUST NOT include a path-resolved UI-schema node (`uiNode` / path `ui:*`).
7. The library MUST export slot context types: `PropertyLabelContext`, `ExpandSymbolContext`, `KeyInputContext`, `TitleInputContext`, `TypeSelectorContext`, `RequiredToggleContext`, `DeleteButtonContext`, `TypePanelContext`, `StringFormatContext`, and the map type `EditorSlotContextMap`. (`OneOfInputContext` MAY remain as the props shape for the built-in Choice option-list control — it is NOT a registry slot.)
7a. The library MUST export `LABEL_CHILD_SLOTS` listing the slots suppressed under a custom `label`. This list MUST include `expandSymbol`.
7b. There is NO built-in `label` entry. Hosts opt in by registering one. Absent a matching `label` entry, the Vue host MUST render the default property-row chrome and dispatch child slots (incl. `expandSymbol`) normally. When a custom `label` wins, the Vue host MUST NOT dispatch any `LABEL_CHILD_SLOTS` entry (expand chrome is part of the custom label's responsibility).
7c. The library MUST export `STRING_PANEL_CHILD_SLOTS` (at least `stringFormat`). The default string `typePanel` MUST compose these via dispatch. Default `stringFormat` entry MUST be registered at low rank. Custom `stringFormat` entries MUST receive `StringFormatContext` and update the standard `format` keyword via `onUpdate`.
7d. Default `expandSymbol` entry MUST be registered at low rank. Custom `expandSymbol` entries MUST receive `ExpandSymbolContext` (`expanded`, `canExpand`, `onToggle`, …).
7e. `PropertyLabelContext` MUST include `expanded`, `canExpand`, and `onToggleExpand` so a custom `label` can still control the property body without the `expandSymbol` child slot.

### Selection

8. The system MUST evaluate every entry's `tester(ctx)` and choose the maximum rank among results `>= 0`.
9. If multiple entries share the maximum rank, the system MUST prefer the **later** entry in the renderer list.
10. If no entry applies, dispatch MUST return `undefined` and the host MAY render a built-in fallback only if that fallback is itself registered as an entry (hosts SHOULD register defaults at low rank instead of hard-coding).
11. The system MUST NOT select renderers by forcing a name from path `ui:renderer`.

### typePanel & unsupported types

12. Default type editors (`StringEditor`, `OneOfEditor`, `CombinatorEditor`, …) MUST register as `slot: "typePanel"` entries (typically rank `1`) matched with `fieldTypeIs(...)` (or equivalent testers).
13. Hosts MUST be able to replace the expansion panel for **any** `EditorFieldType` by registering a higher-rank `typePanel` entry — including Choice (`enum`) and combinators.
14. When no `typePanel` entry matches the current context, the Vue host MUST NOT render a blank / placeholder panel (including the former italic `"null"` fallback).
15. When the active `typeSelector` entry is a host override (name ≠ built-in default) **and** the current `fieldType` is not in the enabled selector options (`listEditorFieldTypes` / `disabledFieldTypes` / `enableEnumType`), the Vue host MUST NOT show that property's type expansion panel.
16. The system MUST NOT expose a nested `oneOfInput` (or similar) registry slot. Choice option-list customization goes through a full enum `typePanel`.

### Testers

17. The library MUST export:
    - `NOT_APPLICABLE = -1`
    - `rankWith(rank, ...predicates)`
    - `and` / `or` / `not`
    - `isSlot(slot)`
    - `fieldTypeIs(type)` / `schemaTypeIs(type)`
    - `schemaHasRef()`
    - `pathEndsWith(...segments)`
    - `always()`
18. Predicates returning false MUST make `rankWith` return `NOT_APPLICABLE`.
19. The library MUST NOT export path-UI helpers that only served `ui:options` / `ui:renderer` matching (`optionIs`, `uiRendererIs`, `resolveUiSchemaAtPath`, compile/decompile path UI entries).
19a. Targeting a slot MUST be expressible with `rankWith` + `isSlot` (and `fieldTypeIs` for `typePanel`) alone. The library MUST NOT require sugar helpers such as `defineSlotRenderer` / `defineLabelRender` for correct placement. (Those helpers MAY appear later as optional Future Work; see ADR-0002.)

Recommended registration patterns (normative examples of how hosts SHOULD match):

| Slot / concern | Context type | Tester |
| --- | --- | --- |
| `label` | `PropertyLabelContext` | `rankWith(N, isSlot("label"))` |
| `expandSymbol` | `ExpandSymbolContext` | `rankWith(N, isSlot("expandSymbol"))` |
| `keyInput` | `KeyInputContext` | `rankWith(N, isSlot("keyInput"))` |
| `titleInput` | `TitleInputContext` | `rankWith(N, isSlot("titleInput"))` |
| `typeSelector` | `TypeSelectorContext` | `rankWith(N, isSlot("typeSelector"))` |
| `requiredToggle` | `RequiredToggleContext` | `rankWith(N, isSlot("requiredToggle"))` |
| `deleteButton` | `DeleteButtonContext` | `rankWith(N, isSlot("deleteButton"))` |
| `typePanel` for a type | `TypePanelContext` | `rankWith(N, isSlot("typePanel"), fieldTypeIs("<EditorFieldType>"))` |
| `stringFormat` | `StringFormatContext` | `rankWith(N, isSlot("stringFormat"))` |
| Path-scoped key | `KeyInputContext` | `rankWith(N, isSlot("keyInput"), pathEndsWith("…"))` |

### Rejected / removed models

20. The system MUST NOT expose path-level `editorUiSchema` / `ui:renderer` / `ui:options` / `ui:readonly` / `ui:placeholder` / `ui:classNames` / `ui:globalOptions` / `ui:hidePropertyMeta` / `"*"` wildcards on `JsonSchemaEditor` or `SchemaVisualEditor`.
21. The system MUST NOT support legacy RJSF-style `ui:keyWidget` / `ui:titleWidget` / `ui:oneOfWidget` / `ui:typeWidget`, nor `:components` / named widget-map registries as the extension API.
22. The system MUST NOT ship `UiSchemaEditor` / entry `propsSchema` meta-edit APIs in this repository.
23. The system MUST NOT use the legacy slot name `field` for type expansion panels; the slot name is `typePanel`.
24. The system MUST NOT expose `oneOfInput` as an `EditorSlot`.

### Vue host

25. `JsonSchemaEditor` MUST take `:renderers` (and optional host-preset `renderers` if that API remains) rather than `:components` / `:registry` widget maps or `:editor-ui-schema`.
26. Product target (ADR-0008): `@jse-editor/vue` / `@jse-editor/react` MUST NOT ship a built-in UI kit binding; control appearance MUST come from an external theme / renderer library and/or host-registered `renderers`. If transitional rank-`1` fallback entries still exist in code, they MUST NOT be documented or marketed as an official theme, and hosts MUST be able to fully replace them with higher-rank entries.
27. When rendering a selected entry, the Vue host SHOULD merge `entry.defaultOptions` into the component's `uiOptions` prop.
28. Custom slot components own their extra state; the editor MUST only provide/inject render context and MUST NOT proxy-manage host widget state.
29. Vue helpers SHOULD expose `resolveTypePanelEntry` / `canExpandPropertyBody` for the unsupported-type gating rules above.
30. Vue MUST share property-body expand UI state via provide/inject (`providePropertyExpandState` / `usePropertyExpanded`) so hosts can read/toggle expand at a path.
31. Vue SHOULD export `useSchemaAtPath` / `usePropertyNode` for reactive path-level schema lookups (in addition to `useSchemaStore().getAtPath`).

### React host

32. The React package (`@jse-editor/react`) MUST expose `JsonSchemaEditor` with a `renderers` prop (and optional host-preset `renderers` if that API remains) rather than widget-map / path `editorUiSchema` APIs.
33. React MUST use Context (not Vue provide/inject) for schema store, renderer registry, optional host chrome classes, translation, and property expand state.
34. React MUST bind `createSchemaStore` via `useSyncExternalStore` (or an equivalent external-store subscription).
35. Requirements 26–29 and the unsupported-type / `typePanel` gating rules apply equally to the React host (`resolveTypePanelEntry` / `canExpandPropertyBody`).
36. React MUST share expand UI state via Context (`PropertyExpandProvider` / `usePropertyExpanded`) and SHOULD export `useSchemaAtPath` / `usePropertyNode`.
37. Astro MUST NOT be offered as a first-class binding target in this repository (see [ADR-0003](../adr/0003-framework-bindings-scope.md)).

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

### Host preset then app override

Given a host-preset title renderer rank 2 and an app title renderer rank 2 appended later  
When both testers apply  
Then the app renderer wins (later at equal rank).

### Custom string typePanel

Given `rankWith(5, isSlot("typePanel"), fieldTypeIs("string"))`  
When expanding a string property  
Then the custom panel is selected instead of `StringEditor`.

### Custom stringFormat inside default string panel

Given `rankWith(5, isSlot("stringFormat"))` and no custom string `typePanel`  
When expanding a string property  
Then the custom format control is selected inside `StringEditor`, while length/pattern remain default.

### Custom enum typePanel (Choice / dictionary)

Given `rankWith(5, isSlot("typePanel"), fieldTypeIs("enum"))`  
When expanding a Choice property  
Then the custom panel replaces the whole default enum panel (including option list). There is no nested `oneOfInput` dispatch.

### Custom typeSelector + unsupported type → no panel

Given a custom `typeSelector` entry and `disabledFieldTypes: ["boolean"]`  
When a property's derived type is `boolean`  
Then no type expansion panel is rendered (and the expand control is omitted when there is also nothing else to show in the body).

### Unknown type → no blank panel

Given a property whose derived `fieldType` matches no `typePanel` entry (e.g. `null` without a default panel)  
When `TypeEditor` resolves the panel  
Then it renders nothing — not a placeholder `"null"` node.


### Custom expandSymbol (no custom label)

Given `rankWith(5, isSlot("expandSymbol"))` and no custom `label`  
When rendering a property row  
Then the custom expand control receives `ExpandSymbolContext` and toggling updates shared expand state.

### Custom label suppresses expandSymbol

Given a custom `label` entry  
When rendering a property row  
Then `expandSymbol` (and other `LABEL_CHILD_SLOTS`) are not dispatched; expand UX if needed uses `PropertyLabelContext.onToggleExpand`.

### Rejected: force via ui:renderer

Given any path tree with `"ui:renderer": "pillType"`  
When mounting `JsonSchemaEditor`  
Then there is no `:editor-ui-schema` prop and dispatch ignores such directives; selection is tester + rank only.
