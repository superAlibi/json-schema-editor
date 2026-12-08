# JSE Monorepo — Extensible JSON Schema Editor

A framework-agnostic JSON Schema visual editor monorepo inspired by [`gcasotti/jsonschema-builder-vue`](https://github.com/gcasotti/jsonschema-builder-vue) (and the original React [`jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) by Ophir LOJKINE) and the layered UI architecture of [`react-jsonschema-form`](https://github.com/rjsf-team/react-jsonschema-form).

## Packages

| Package | Description |
| --- | --- |
| [`@jse/core`](./packages/core) | Pure TypeScript JSON Schema domain: types, immutable operations, observable store, Zod constraint validation, pluggable Ajv JSON validator, JSON-to-schema inference, and i18n (`en` / `zh`). Zero Vue/React/PrimeVue dependencies. |
| [`@jse/ui-schema`](./packages/ui-schema) | Independent, framework-agnostic UI Definition layer: `EditorUiSchema`, `createUiSchemaStore`, `ComponentDefinition` with explicit `propsSchema`, component registry, `propsSchema` option validation, theme presets, and optional decompiler adapters. |
| [`@jse/vue`](./packages/vue) | Vue 3 visual schema editor (`JsonSchemaEditor`, `SchemaVisualEditor`), independent UI definition editor (`UiSchemaEditor`), dependency-free primitives, `--jse-*` semantic CSS tokens, Tailwind CSS v4 preset, and default fallbacks. |
| [`@jse/vue-shadcn`](./packages/vue-shadcn) | Custom shadcn/ui-styled `keyInput` + `titleInput` theme pack used to verify the extension points outside the default `@jse/vue` primitives. |
| [`@jse/vue-nuxtui`](./packages/vue-nuxtui) | Nuxt UI-styled `keyInput` + `titleInput` theme pack (emerald primary, outline ring) without requiring Nuxt / `@nuxt/ui`. |
| `packages/react` | Reserved for future React 18/19 adapter reusing `@jse/core` + `@jse/ui-schema`. |
| `packages/solid` | Reserved for future SolidJS adapter reusing `@jse/core` + `@jse/ui-schema`. |
| `packages/themes` | Reserved for additional UI-library theme packs (`EditorThemePreset`); shipped packs include `@jse/vue-shadcn` and `@jse/vue-nuxtui`. |
| [`@jse/playground`](./apps/playground) | Interactive Vue 3 + Tailwind CSS v4 demo: default vs shadcn key/title inputs, Choice vs combinator samples, custom widgets, `propsSchema` → `UiSchema` loop, live form preview. |

## Field-type dual mode (important)

UI field types are **not** 1:1 with every JSON Schema keyword:

| UI type | Storage / meaning | Editor |
| --- | --- | --- |
| **`enum`** (product Choice) | Labeled `oneOf` branches `{ const, title?, description? }` — **not** the bare `enum` keyword as the product main path | `OneOfEditor` |
| **`oneOf` / `anyOf` / `allOf`** | True combinators (arbitrary branch schemas), jsonjoy-builder style | `CombinatorEditor` |
| `string` / `number` / `integer` / … | Ordinary typed schemas | type editors |

Detection (`deriveEditorFieldType`): const-only `oneOf` (or legacy read of `enum`) → UI `enum` when `enableEnumType` is true; otherwise a combinator key wins. Gate product Choice with `:enable-enum-type="false"` without hiding combinators. Hide any types via `:disabled-field-types="['boolean','allOf']"` (default all enabled). `"ref"` (`$ref`) is available in type pickers.

## Quick Start (Vue 3)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaEditor, type JSONSchema } from "@jse/vue";
import "@jse/vue/styles.css";

const schema = ref<JSONSchema>({
  type: "object",
  properties: {
    username: { type: "string", title: "Username" },
    age: { type: "integer", minimum: 0, title: "Age" },
    // Product enum = labeled oneOf (const + title), not bare `enum: [...]`
    role: {
      type: "string",
      title: "Role",
      oneOf: [
        { const: "admin", title: "Administrator" },
        { const: "editor", title: "Editor" },
        { const: "viewer", title: "Viewer" },
      ],
    },
    // True combinator oneOf (arbitrary branch schemas)
    paymentMethod: {
      title: "Payment",
      oneOf: [
        { type: "object", title: "Card", properties: { last4: { type: "string" } } },
        { type: "object", title: "Bank", properties: { iban: { type: "string" } } },
      ],
    },
  },
  required: ["username"],
});
</script>

<template>
  <JsonSchemaEditor
    :schema="schema"
    @update:schema="schema = $event"
  />
</template>
```

> **Note:** `JsonSchemaEditor` / `SchemaVisualEditor` use `:schema` + `@update:schema` (not `v-model`).

## Extension Points & RJSF-Style UI Layer

Property rows follow jsonschema-builder-vue: inline **key** and **schema.title**, both replaceable.

### 1. Shorthand Extension Props (`:components`)

```vue
<JsonSchemaEditor
  :schema="schema"
  :components="{
    keyInput: MyCatalogKeyInput,
    titleInput: MyTitleInput,
    oneOfInput: MyDictOneOfImporter,
    typeSelector: MyTypeSelector,
  }"
  @update:schema="schema = $event"
/>
```

Fallbacks: `DefaultKeyInput`, `DefaultTitleInput`, `DefaultOneOfInput`, `TypeDropdown`.  
Slots `#key-input`, `#title-input`, `#oneof-input` take highest precedence.  
When `components.keyInput` / `#key-input` is set, built-in title/description controls hide by default; the custom key widget writes them via `KeyInputContext.onUpdateMeta({ title, description })` (override with `:hide-property-meta="false"` or `ui:hidePropertyMeta`).  
Shadcn pack: `@jse/vue-shadcn` → `shadcnEditorTheme`.

### 2. Independent UI Definition (`:registry` + `:editor-ui-schema`)

```ts
import { createComponentRegistry, defineComponentDefinition } from "@jse/ui-schema";

const registry = createComponentRegistry([
  defineComponentDefinition({
    name: "catalogKey",
    kind: "widget",
    slot: "keyInput",
    propsSchema: {
      type: "object",
      properties: {
        prefix: { type: "string" },
        allowCustom: { type: "boolean" },
      },
    },
    component: DictKeySelect,
  }),
]);

const editorUiSchema = {
  "ui:keyWidget": "catalogKey",
  "ui:options": { prefix: "biz_", allowCustom: true },
  country: {
    "ui:oneOfWidget": "dictOneOfImporter",
    "ui:options": { dictId: "countries" },
  },
};
```

## Theming (`--jse-*` + Tailwind CSS)

- **Plain CSS**: Import `@jse/vue/styles.css` and override `--jse-*` (or toggle `.dark` / `[data-theme="dark"]`).
- **Tailwind CSS v4**: Import `@jse/vue/tailwind.css` and pass `:theme` / `:theme-preset`.
- **shadcn widgets**: Import `@jse/vue-shadcn/styles.css` and pass `:theme-preset="shadcnEditorTheme"`.
- **Nuxt UI widgets**: Import `@jse/vue-nuxtui/styles.css` and pass `:theme-preset="nuxtUiEditorTheme"`.

## Playground

```bash
pnpm install
pnpm dev        # apps/playground on http://0.0.0.0:5173
```

In the demo:

- Theme select → **shadcn key/title inputs** swaps default `JseInput` for `@jse/vue-shadcn`.
- Sample fields: `country` / `role` = labeled Choice; `paymentMethod` = combinator `oneOf`.
- Toggles for custom `keyInput` / batch `oneOfInput` / pill `typeSelector`, plus UI-definition and live preview tabs.

See [`apps/playground/README.md`](./apps/playground/README.md).

## Development Commands

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm dev
```

More detail: [`docs/architecture.md`](./docs/architecture.md), [`docs/jsonjoy-builder-gap.md`](./docs/jsonjoy-builder-gap.md), [`CHANGELOG.md`](./CHANGELOG.md).

## Attribution & License

MIT License — see [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).  
Based on `jsonschema-builder-vue` (Copyright © 2026 Gianluca Casotti) and `jsonjoy-builder` (Copyright © 2025 Ophir LOJKINE), with UI-layer inspiration from `react-jsonschema-form`.
