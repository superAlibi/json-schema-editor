# JSE Monorepo — Extensible JSON Schema Editor

A framework-agnostic JSON Schema visual editor monorepo inspired by [`gcasotti/jsonschema-builder-vue`](https://github.com/gcasotti/jsonschema-builder-vue) (and the original React implementation by Ophir LOJKINE) and the layered UI architecture of [`react-jsonschema-form`](https://github.com/rjsf-team/react-jsonschema-form).

## Packages

| Package | Description |
| --- | --- |
| [`@jse/core`](./packages/core) | Pure TypeScript JSON Schema domain: types, immutable operations, observable store, Zod constraint validation, pluggable Ajv JSON validator, JSON-to-schema inference, and i18n (`en` / `zh`). Zero Vue/React/PrimeVue dependencies. |
| [`@jse/ui-schema`](./packages/ui-schema) | Independent, framework-agnostic UI Definition layer: `EditorUiSchema`, `createUiSchemaStore`, `ComponentDefinition` with explicit `propsSchema`, component registry, `propsSchema` option validation, theme presets, and optional decompiler adapters. |
| [`@jse/vue`](./packages/vue) | Vue 3 visual schema editor (`JsonSchemaEditor`, `SchemaVisualEditor`), independent UI definition editor (`UiSchemaEditor`), dependency-free primitives, `--jse-*` semantic CSS tokens, Tailwind CSS v4 preset, and default fallbacks. |
| `packages/react` | Reserved for future React 18/19 adapter reusing `@jse/core` + `@jse/ui-schema`. |
| `packages/solid` | Reserved for future SolidJS adapter reusing `@jse/core` + `@jse/ui-schema`. |
| `packages/themes` | Reserved for future UI-library theme packs (`EditorThemePreset`). |
| [`@jse/vue-shadcn`](./packages/vue-shadcn) | Custom shadcn/ui-styled `keyInput` + `titleInput` theme pack used to verify the extension points outside the default `@jse/vue` primitives. |
| [`@jse/playground`](./apps/playground) | Interactive Vue 3 + Tailwind CSS v4 demo showcasing default vs shadcn key/title inputs, custom `keyInput`, custom batch `oneOfInput`, Tailwind themes, the `propsSchema` → `UiSchema` closed loop, and live form preview. |

## Quick Start (Vue 3)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaEditor, type JSONSchema } from "@jse/vue";
import "@jse/vue/styles.css";

const schema = ref<JSONSchema>({
  type: "object",
  properties: {
    username: { type: "string", description: "Login name" },
    age: { type: "integer", minimum: 0 },
    role: { type: "string", enum: ["admin", "editor", "viewer"] },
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

> **Note (API accuracy):** Unlike upstream's README, `JsonSchemaEditor` and standalone `SchemaVisualEditor` use `:schema` + `@update:schema` (not `v-model`).

## Extension Points & RJSF-Style UI Layer

### 1. Shorthand Extension Props (`:components`)

Replace key input, title input, oneOf importer, or type selector globally; omitted slots automatically fall back to built-in defaults (`DefaultKeyInput`, `DefaultTitleInput`, `DefaultOneOfInput`, `TypeDropdown`). Injected components are automatically wrapped with `markRaw()`.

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

Scoped slots `#key-input`, `#title-input`, and `#oneof-input` are also supported and take highest precedence. For a ready-made shadcn-styled pack, use `@jse/vue-shadcn`'s `shadcnEditorTheme`.

### 2. Independent UI Definition (`:registry` + `:editor-ui-schema`)

Keep schema structure and UI rendering completely decoupled via `@jse/ui-schema`:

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

```vue
<JsonSchemaEditor
  :schema="schema"
  :registry="registry.toEditorRegistry()"
  :editor-ui-schema="editorUiSchema"
  @update:schema="schema = $event"
/>
```

## Theming (`--jse-*` + Tailwind CSS)

- **Plain CSS**: Import `@jse/vue/styles.css` and override `--jse-*` tokens on your wrapper (or toggle `.dark` / `[data-theme="dark"]`).
- **Tailwind CSS v4**: Import `@jse/vue/tailwind.css` for `@theme` utilities (`bg-jse-accent`, `border-jse-border`, etc.) and pass `:theme` slot classes or `:theme-preset`.

## Development Commands

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm dev        # starts apps/playground
```

For full architecture details, decompilation trade-offs, and React/Solid extension guidelines, see [`docs/architecture.md`](./docs/architecture.md).

## Attribution & License

MIT License — see [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).
Based on `jsonschema-builder-vue` (Copyright © 2026 Gianluca Casotti) and `jsonjoy-builder` (Copyright © 2025 Ophir LOJKINE), with UI-layer inspiration from `react-jsonschema-form`.
