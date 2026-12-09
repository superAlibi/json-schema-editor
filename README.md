# JSE Monorepo — Extensible JSON Schema Editor

A framework-agnostic JSON Schema visual editor monorepo inspired by [`gcasotti/jsonschema-builder-vue`](https://github.com/gcasotti/jsonschema-builder-vue) (and the original React [`jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) by Ophir LOJKINE). UI extension uses a **JSON Forms–style renderer registry** (`tester` + `rank`); see [ADR-0001](./docs/adr/0001-jsonforms-style-renderer-registry.md).

## Packages

| Package | Description |
| --- | --- |
| [`@jse/core`](./packages/core) | Pure TypeScript JSON Schema domain: types, immutable operations, observable store, Zod constraint validation, pluggable Ajv JSON validator, JSON-to-schema inference, and i18n (`en` / `zh`). Zero Vue/React/PrimeVue dependencies. |
| [`@jse/ui-schema`](./packages/ui-schema) | Framework-agnostic editor UI layer: renderer registry (`defineRendererEntry` + testers), slot context types, theme presets. |
| [`@jse/vue`](./packages/vue) | Vue 3 visual schema editor (`JsonSchemaEditor`, `SchemaVisualEditor`), dependency-free primitives, `--jse-*` tokens, Tailwind v4 preset, default renderers. |
| [`@jse/vue-shadcn`](./packages/vue-shadcn) | shadcn-styled `keyInput` / `titleInput` theme pack (`renderers` rank 2). |
| [`@jse/vue-nuxtui`](./packages/vue-nuxtui) | Nuxt UI-styled `keyInput` / `titleInput` theme pack without requiring Nuxt / `@nuxt/ui`. |
| `packages/react` | Reserved for future React 18/19 adapter reusing `@jse/core` + `@jse/ui-schema`. |
| `packages/solid` | Reserved for future SolidJS adapter reusing `@jse/core` + `@jse/ui-schema`. |
| `packages/themes` | Reserved for additional UI-library theme packs (`EditorThemePreset`); shipped packs include `@jse/vue-shadcn` and `@jse/vue-nuxtui`. |
| [`@jse/playground`](./apps/playground) | Interactive Vue 3 + Tailwind CSS v4 demo: themes, Choice vs combinator samples, custom renderers, live form preview. |
| [`@jse/docs`](./apps/docs) | Astro Starlight docs (sidebar: getting started → custom components → deep ADR/specs). Syncs repo `docs/`, embeds playground Vue islands. Not an Astro editor binding; no site-wide content i18n. |

## Field-type dual mode (important)

UI field types are **not** 1:1 with every JSON Schema keyword:

| UI type | Storage / meaning | Editor |
| --- | --- | --- |
| **`enum`** (product Choice) | Labeled `oneOf` branches `{ const, title?, description? }` — **not** the bare `enum` keyword as the product main path | `OneOfEditor` |
| **`oneOf` / `anyOf` / `allOf`** | True combinators (arbitrary branch schemas), jsonjoy-builder style | `CombinatorEditor` |
| `string` / `number` / `integer` / … | Ordinary typed schemas | type editors |

Detection (`deriveEditorFieldType`): const-only `oneOf` (or legacy read of `enum`) → UI `enum` when `enableEnumType` is true; otherwise a combinator key wins. Gate product Choice with `:enable-enum-type="false"` without hiding combinators. Hide any types via `:disabled-field-types="['boolean','allOf']"` (default all enabled). `"ref"` (`$ref`) is available in type pickers.

## Usage guide

End-to-end integration (install, editing, custom `renderer` / `typeSelector`, attribution): **[`docs/usage.md`](./docs/usage.md)** (中文). Architecture and ADR/Spec remain the source of truth for design decisions. Browse locally via the Astro site: `pnpm docs` ([`apps/docs`](./apps/docs)).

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

## Extension Points (JSON Forms–style renderer registry)

Property rows: inline **key** and **schema.title**, both replaceable via renderer entries.

```ts
import { defineRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { markRaw } from "vue";

const customRenderers = [
  defineRendererEntry({
    name: "catalogKey",
    renderer: markRaw(DictKeySelect),
    tester: rankWith(5, isSlot("keyInput")),
    defaultOptions: { prefix: "biz_", allowCustom: true },
  }),
];
```

```vue
<JsonSchemaEditor
  :schema="schema"
  :renderers="customRenderers"
  @update:schema="schema = $event"
/>
```

Defaults ship at rank 1; theme packs at rank 2; app overrides typically ≥ 5. Custom widgets own their parameters (`defaultOptions` / component state); the editor only provide/injects render context. There is no path-level `editorUiSchema`. Slot tree: optional parent `label` → children `keyInput` / `titleInput` / `typeSelector` / `requiredToggle` / `deleteButton`; sibling `typePanel`. More: [`docs/usage.md`](./docs/usage.md). Spec: [`docs/specs/renderer-registry.md`](./docs/specs/renderer-registry.md).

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
- Separate routes for custom `keyInput` / enum `typePanel` / pill `typeSelector` / string `typePanel`, plus live preview.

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

More detail: [`docs/usage.md`](./docs/usage.md), [`docs/architecture.md`](./docs/architecture.md), [`docs/jsonjoy-builder-gap.md`](./docs/jsonjoy-builder-gap.md), [`CHANGELOG.md`](./CHANGELOG.md).

## Attribution & License

MIT License — see [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).

This repository draws from the following projects (see [`NOTICE`](./NOTICE) for copyright detail):

| Project | Role in this monorepo |
| --- | --- |
| [`gcasotti/jsonschema-builder-vue`](https://github.com/gcasotti/jsonschema-builder-vue) | Vue port baseline (schema types, store patterns, property-row UX) |
| [`lovasoa/jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) | Original React schema builder; combinator UX and related editor behaviors |
| [`eclipsesource/jsonforms`](https://github.com/eclipsesource/jsonforms) | JSON Forms–style renderer registry (`tester` + `rank`) for UI extension |
| [`rjsf-team/react-jsonschema-form`](https://github.com/rjsf-team/react-jsonschema-form) | UI Schema / widgets / fields patterns that informed the UI layer |

Clone URLs: `git@github.com:lovasoa/jsonjoy-builder.git`, `git@github.com:eclipsesource/jsonforms.git`, `git@github.com:rjsf-team/react-jsonschema-form.git`.
