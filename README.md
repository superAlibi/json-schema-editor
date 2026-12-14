# JSE Monorepo — Extensible JSON Schema Editor

A framework-agnostic JSON Schema visual editor monorepo inspired by the React [`jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) (Ophir LOJKINE). UI extension uses a **JSON Forms–style renderer registry** (`tester` + `rank`); framework bindings ship **without built-in UI** — appearance comes from external theme / host `renderers` (see [ADR-0001](./docs/adr/0001-jsonforms-style-renderer-registry.md), [ADR-0008](./docs/adr/0008-framework-bindings-no-builtin-ui.md)).

## Packages

| Package | Description |
| --- | --- |
| [`@jse-editor/core`](./packages/core) | Pure TypeScript JSON Schema domain: types, immutable operations, observable store, Zod constraint validation, pluggable Ajv JSON validator, JSON-to-schema inference, and i18n (`en` / `zh`). Zero Vue/React/PrimeVue dependencies. |
| [`@jse-editor/ui-schema`](./packages/ui-schema) | Framework-agnostic **slot / registry contract**: `defineRendererEntry` + testers, slot context types (not a theme pack; see [ADR-0007](./docs/adr/0007-no-official-themes-keep-ui-schema.md)). |
| [`@jse-editor/vue`](./packages/vue) | Vue 3 bindings + editor layout shell / slot dispatchers (**no** concrete widgets; ADR-0008). |
| [`@jse-editor/vue-nuxt`](./packages/vue-nuxt) | Nuxt UI renderer set + `JsonSchemaEditor` wrapper for Vue. |
| [`@jse-editor/react`](./packages/react) | React bindings + editor layout shell / slot dispatchers (**no** concrete widgets; ADR-0008). |
| [`@jse-editor/react-shadcn`](./packages/react-shadcn) | shadcn/ui renderer set + `JsonSchemaEditor` wrapper for React. |
| `packages/solid` | Reserved for future SolidJS adapter reusing `@jse-editor/core` + `@jse-editor/ui-schema`. |
| [`@jse-editor/docs`](./apps/docs) | Astro Starlight docs (sidebar: getting started → custom components → deep ADR/specs). Syncs repo `docs/`, hosts Vue/React demo islands. Not an Astro editor binding; no site-wide content i18n. |

> Framework + renderer set: Vue → `@jse-editor/vue` + `@jse-editor/vue-nuxt`; React → `@jse-editor/react` + `@jse-editor/react-shadcn` (ADR-0008). Legacy `@jse-editor/vue-shadcn` / `@jse-editor/vue-nuxtui` / `packages/themes` are removed.

## Field-type dual mode (important)

UI field types are **not** 1:1 with every JSON Schema keyword:

| UI type | Storage / meaning | Editor |
| --- | --- | --- |
| **`enum`** (product Choice) | Labeled `oneOf` branches `{ const, title?, description? }` — **not** the bare `enum` keyword as the product main path | `OneOfEditor` |
| **`oneOf` / `anyOf` / `allOf`** | True combinators (arbitrary branch schemas), jsonjoy-builder style | `CombinatorEditor` |
| `string` / `number` / `integer` / … | Ordinary typed schemas | type editors |

Detection (`deriveEditorFieldType`): const-only `oneOf` (or legacy read of `enum`) → UI `enum` when `enableEnumType` is true; otherwise a combinator key wins. Gate product Choice with `:enable-enum-type="false"` without hiding combinators. Hide any types via `:disabled-field-types="['boolean','allOf']"` (default all enabled). `"ref"` (`$ref`) is available in type pickers.

## Usage guide

End-to-end integration (install, editing, custom `renderer` / `typeSelector`, attribution): **[`docs/usage.md`](./docs/usage.md)** (中文). Architecture and ADR/Spec remain the source of truth for design decisions. To browse the Astro docs site locally, see [Interactive demos](#interactive-demos) below (`pnpm docs` → [`apps/docs`](./apps/docs)).

## Quick Start (Vue 3)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaEditor, type JSONSchema } from "@jse-editor/vue-nuxt";
import "@jse-editor/vue-nuxt/styles.css";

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
import { defineRendererEntry, isSlot, rankWith } from "@jse-editor/ui-schema";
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

Provide a renderer set from an external theme library and/or host `renderers` (typically rank ≥ 2, often ≥ 5). Custom widgets own their parameters (`defaultOptions` / component state); the binding only provide/injects render context. There is no path-level `editorUiSchema` and **no official theme packs**. Slot tree: optional parent `label` → children `keyInput` / `titleInput` / `typeSelector` / `requiredToggle` / `deleteButton`; sibling `typePanel`. More: [`docs/usage.md`](./docs/usage.md). Spec: [`docs/specs/renderer-registry.md`](./docs/specs/renderer-registry.md). ADR: [0007](./docs/adr/0007-no-official-themes-keep-ui-schema.md), [0008](./docs/adr/0008-framework-bindings-no-builtin-ui.md).

## Appearance (external theme / host + optional chrome hooks)

- **Controls**: Pass `renderers` from an external theme library or wrap your design-system components (ADR-0008).
- **Optional shell CSS**: Import `@jse-editor/vue-nuxt/styles.css` and override `--jse-*` (or toggle `.dark` / `[data-theme="dark"]`); or import `@jse-editor/vue-nuxt/tailwind.css` and pass `:theme` class maps.
- Do **not** rely on first-party shadcn / Nuxt UI theme packages (ADR-0007).

## Interactive demos

Interactive Vue / React examples live only in the docs site (`apps/docs` islands under `/demos` and `/demos-react`). From this repo root:

```bash
pnpm install
pnpm docs       # Astro docs site + Vue/React demos → http://0.0.0.0:4320
```

## Development Commands

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm docs       # same as Interactive demos → http://0.0.0.0:4320
```

## Publishing

Published packages use the `@jse-editor` npm scope and [Changesets](https://github.com/changesets/changesets) (fixed versioning). See [`docs/publishing.md`](./docs/publishing.md). `@jse-editor/docs` stays **private** and is never published to npm.

```bash
pnpm changeset          # record a user-facing change
pnpm version-packages   # bump versions + changelogs
pnpm release            # build packages/** + publish (requires npm login; skips docs)
```

More detail: [`docs/usage.md`](./docs/usage.md), [`docs/architecture.md`](./docs/architecture.md), [`docs/jsonjoy-builder-gap.md`](./docs/jsonjoy-builder-gap.md), [`CHANGELOG.md`](./CHANGELOG.md).

## Attribution & License

MIT License — see [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).

This repository draws from the following projects (see [`NOTICE`](./NOTICE) for copyright detail):

| Project | Role in this monorepo |
| --- | --- |
| [`lovasoa/jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) | Original React schema builder; combinator UX and related editor behaviors |
| [`eclipsesource/jsonforms`](https://github.com/eclipsesource/jsonforms) | JSON Forms–style renderer registry (`tester` + `rank`); package split (bindings without UI + external renderer sets) |
| [`rjsf-team/react-jsonschema-form`](https://github.com/rjsf-team/react-jsonschema-form) | Early UI Schema / widgets / fields ideas; this repo switched to the JSON Forms registry model |

Clone URLs: `git@github.com:lovasoa/jsonjoy-builder.git`, `git@github.com:eclipsesource/jsonforms.git`, `git@github.com:rjsf-team/react-jsonschema-form.git`.
