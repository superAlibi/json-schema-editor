# `@jse/react`

React visual JSON Schema editor built on `@jse/core` + `@jse/ui-schema`.

## Defaults

- Primitives: `JseInput`, `JseButton`, … (`--jse-*` tokens). Property row: inline **key** + **title**.
- Slot tree: optional `label` (custom = whole row incl. expand) → row children (`expandSymbol`, `keyInput`, …); sibling `typePanel` → control children (e.g. `stringFormat`).
- Default renderers (rank 1) for row/typePanel/control slots (`DefaultOneOfInput` is composed inside the enum panel, not a slot).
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
