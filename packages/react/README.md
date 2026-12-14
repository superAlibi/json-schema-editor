# `@jse/react`

React **framework binding** for the JSON Schema editor (`@jse/core` + `@jse/ui-schema`). Product target: **no built-in UI kit** — appearance from external theme libraries / host `renderers` ([ADR-0008](../../docs/adr/0008-framework-bindings-no-builtin-ui.md)). No official theme packs ([ADR-0007](../../docs/adr/0007-no-official-themes-keep-ui-schema.md)).

## Binding notes

- Optional chrome: `JseInput` / `JseButton` … and `--jse-*` tokens (not a theme product). Property row: inline **key** + **title**.
- Slot tree: optional `label` (custom = whole row incl. expand) → row children (`expandSymbol`, `keyInput`, …); sibling `typePanel` → control children (e.g. `stringFormat`).
- Transitional rank-1 fallbacks may still exist in code until a follow-up; prefer host / external `renderers`.
- Path hooks: `useSchemaAtPath` / `usePropertyNode` / `usePropertyExpanded`.
- Dual-mode routing in `TypeEditor`: UI `enum` → `OneOfEditor`; UI `oneOf`/`anyOf`/`allOf` → `CombinatorEditor`; `"ref"` → `RefEditor`.
- `enableEnumType` (default `true`); `disabledFieldTypes` opt-out list.

## Custom renderers

```tsx
import { defineRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { JsonSchemaEditor } from "@jse/react";

const renderers = [
  defineRendererEntry({
    name: "myKey",
    renderer: MyKeyInput,
    tester: rankWith(5, isSlot("keyInput")),
  }),
];

<JsonSchemaEditor
  schema={schema}
  renderers={renderers}
  onSchemaChange={setSchema}
/>
```

Styles: `@jse/react/styles.css`, `@jse/react/tokens.css`, `@jse/react/tailwind.css`.
