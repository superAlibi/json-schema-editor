# `@jse/vue`

Vue 3 **framework binding** for the JSON Schema editor (`@jse/core` + `@jse/ui-schema`). Product target: **no built-in UI kit** — appearance from external theme libraries / host `renderers` ([ADR-0008](../../docs/adr/0008-framework-bindings-no-builtin-ui.md)). No official theme packs ([ADR-0007](../../docs/adr/0007-no-official-themes-keep-ui-schema.md)).

## Binding notes

- Optional chrome: `JseInput` / `JseButton` … and `--jse-*` tokens (not a theme product). Property row: inline **key** + **title**.
- Slot tree: optional `label` (custom = whole row incl. expand) → row children (`expandSymbol`, `keyInput`, …); sibling `typePanel` → control children (e.g. `stringFormat`).
- Transitional rank-1 fallbacks may still exist in code until a follow-up; prefer host / external `renderers`.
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

Full integration guide: [`docs/usage.md`](../../docs/usage.md). Registry: [ADR-0001](../../docs/adr/0001-jsonforms-style-renderer-registry.md), [ADR-0008](../../docs/adr/0008-framework-bindings-no-builtin-ui.md), [Spec](../../docs/specs/renderer-registry.md).

Styles: `@jse/vue/styles.css`, `@jse/vue/tokens.css`, `@jse/vue/tailwind.css`.
