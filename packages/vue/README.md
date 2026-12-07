# `@jse/vue`

Vue 3 visual JSON Schema editor built on `@jse/core` + `@jse/ui-schema`.

## Defaults

- Primitives: `JseInput`, `JseButton`, … (`--jse-*` tokens). Property row: inline **key** + **title** (jsonschema-builder-vue style).
- Fallbacks: `DefaultKeyInput`, `DefaultTitleInput`, `DefaultOneOfInput`, `TypeDropdown`.
- Dual-mode routing in `TypeEditor`: UI `enum` → `OneOfEditor`; UI `oneOf`/`anyOf`/`allOf` → `CombinatorEditor`.
- Prop `:enable-enum-type` (default `true`) hides product Choice without removing combinators.

## Custom inputs

```vue
<JsonSchemaEditor
  :schema="schema"
  :components="{ keyInput, titleInput }"
  @update:schema="schema = $event"
/>
```

Or use the shadcn verification pack: [`@jse/vue-shadcn`](../vue-shadcn).

Styles: `@jse/vue/styles.css`, `@jse/vue/tokens.css`, `@jse/vue/tailwind.css`.
