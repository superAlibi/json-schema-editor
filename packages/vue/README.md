# `@jse/vue`

Vue 3 visual JSON Schema editor built on `@jse/core` + `@jse/ui-schema`.

## Defaults

- Primitives: `JseInput`, `JseButton`, … (`--jse-*` tokens). Property row: inline **key** + **title**.
- Slot tree: optional `label` (custom = whole row incl. expand) → row children (`expandSymbol`, `keyInput`, …); sibling `typePanel` → control children (e.g. `stringFormat`).
- Default renderers (rank 1) for row/typePanel/control slots (`DefaultOneOfInput` is composed inside the enum panel, not a slot).
- Path hooks: `useSchemaAtPath` / `usePropertyNode` / `usePropertyExpanded` (see `docs/usage.md` §4.3).
- Dual-mode routing in `TypeEditor`: UI `enum` → `OneOfEditor`; UI `oneOf`/`anyOf`/`allOf` → `CombinatorEditor`; `"ref"` → `RefEditor`.
- `:enable-enum-type` (default `true`); `:disabled-field-types` opt-out list.

## Custom renderers

```ts
import { defineRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { markRaw } from "vue";

const renderers = [
  defineRendererEntry({
    name: "myKey",
    renderer: markRaw(MyKeyInput),
    tester: rankWith(5, isSlot("keyInput")),
  }),
];
```

```vue
<JsonSchemaEditor
  :schema="schema"
  :renderers="renderers"
  @update:schema="schema = $event"
/>
```

Or use a theme pack: [`@jse/vue-shadcn`](../vue-shadcn) / [`@jse/vue-nuxtui`](../vue-nuxtui) via `:theme-preset`.

Full integration guide: [`docs/usage.md`](../../docs/usage.md). Registry contract: [ADR-0001](../../docs/adr/0001-jsonforms-style-renderer-registry.md) and [Spec](../../docs/specs/renderer-registry.md).

Styles: `@jse/vue/styles.css`, `@jse/vue/tokens.css`, `@jse/vue/tailwind.css`.
