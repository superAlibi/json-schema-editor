# jse-monorepo

Modular, themeable, framework-agnostic JSON Schema editor monorepo — Vue 3 first, designed for future React and SolidJS view adapters.

## Packages

| Directory | Package | Status | Description |
|---|---|---|---|
| `packages/core` | `@jse/core` | Ready | Framework-agnostic schema types, headless observable `SchemaStore`, immutable tree operations, Zod constraint validation tree, Ajv JSON validator, JSON-to-Schema inference, i18n (`en`, `zh`), extension point contracts |
| `packages/vue` | `@jse/vue` | Ready | Vue 3 visual editor built on dependency-free UI primitives, `--jse-*` semantic CSS tokens, Tailwind CSS v4 preset, and `keyInput` / `enumInput` extension points |
| `packages/react` | `@jse/react` | Reserved | Planned React 18/19 adapter (`useSyncExternalStore` + Context registry) |
| `packages/solid` | `@jse/solid` | Reserved | Planned SolidJS adapter (`createSignal` + Context registry) |
| `apps/playground` | `@jse/playground` | Ready | Interactive demo showcasing default fallbacks, custom `keyInput` / `enumInput`, and Tailwind CSS theming |

## Quick Start

```bash
pnpm install
pnpm dev
```

Common workspace commands:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Basic Usage (Vue 3)

`JsonSchemaEditor` uses `:schema` + `@update:schema` (compatible with `v-model:schema`):

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaEditor, type JSONSchema } from "@jse/vue";
import "@jse/vue/styles.css";

const schema = ref<JSONSchema>({
  type: "object",
  properties: {
    status: { type: "string", enum: ["draft", "published"] },
  },
  required: ["status"],
});
</script>

<template>
  <JsonSchemaEditor
    v-model:schema="schema"
    :show-json-editor="true"
    :show-fullscreen="true"
    :enable-enum-type="true"
  />
</template>
```

`SchemaVisualEditor` also works standalone with `:schema` and `@update:schema` (or inside `JsonSchemaEditor` via injected store).

## Custom Component Extension Points

Inject custom components for property keys (`keyInput`) and enum value editing/importing (`enumInput`) via `:components` prop, `provideEditorComponents()`, or `#key-input` / `#enum-input` scoped slots.

- **Fallback behavior**: If `keyInput` is omitted, a plain text input (`DefaultKeyInput`) is rendered. If `enumInput` is omitted, manual chip-based enum entry (`DefaultEnumInput`) is rendered.
- **`markRaw` protection**: `@jse/vue` automatically wraps injected components with `markRaw` internally so Vue never turns component definitions into reactive proxies.
- **Atomic batch enum update**: `enumInput` calls `onUpdate(newValues)` once with the full array, updating the store in a single commit and avoiding rate-limit drops (`MAX_COMMITS_PER_BATCH`).

```vue
<script setup lang="ts">
import { markRaw } from "vue";
import { JsonSchemaEditor, type EditorComponents } from "@jse/vue";
import DictKeySelect from "./DictKeySelect.vue";
import DictEnumImporter from "./DictEnumImporter.vue";

const components: EditorComponents = {
  keyInput: markRaw(DictKeySelect),
  enumInput: markRaw(DictEnumImporter),
};
</script>

<template>
  <JsonSchemaEditor v-model:schema="schema" :components="components" />
</template>
```

## Theming (`--jse-*` & Tailwind CSS)

No PrimeVue or third-party UI library is required. Customize appearance at three levels:

1. **CSS variables (`--jse-*`)**: Override tokens on `.jse-root` or a wrapper element (light & `.dark` / `[data-theme="dark"]` supported out of the box).
2. **Tailwind CSS v4 preset**: Import `@jse/vue/tailwind.css` to map `--color-jse-*` theme colors onto `--jse-*` tokens.
3. **Slot class overrides (`:theme` prop)**: Pass Tailwind classes for `root`, `header`, `panel`, `row`, `button`, `buttonPrimary`, `input`, `badge`, `chip`, `dialog` (merged with `tailwind-merge`).

See [`docs/architecture.md`](./docs/architecture.md) for the full API specification, store invariants, and React/SolidJS adapter guidelines.

## License & Acknowledgments

MIT License — see [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).

Core schema operations, constraint validation, JSON Schema inference, and visual editor design were adapted from:
- [`gcasotti/jsonschema-builder-vue`](https://github.com/gcasotti/jsonschema-builder-vue) (MIT, Copyright (c) 2026 Gianluca Casotti)
- [`lovasoa/jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) (MIT, Copyright (c) 2025 Ophir LOJKINE)
