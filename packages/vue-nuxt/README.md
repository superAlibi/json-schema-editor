# `@jse-editor/vue-nuxt`

Nuxt UI–styled **renderer set** and `JsonSchemaEditor` for Vue. Depends on [`@jse-editor/vue`](../vue) (framework / context only).

## Install

```bash
pnpm add @jse-editor/vue @jse-editor/vue-nuxt vue
```

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaEditor, type JSONSchema } from "@jse-editor/vue-nuxt";
import "@jse-editor/vue-nuxt/styles.css";

const schema = ref<JSONSchema>({ type: "object", properties: {} });
</script>

<template>
  <JsonSchemaEditor :schema="schema" @update:schema="schema = $event" />
</template>
```

## Layout

- Framework wiring: `@jse-editor/vue` (store, registry provide/inject, hooks)
- This package: default rank-1 renderers, type panels, primitives, editor chrome, Nuxt UI tokens

See [ADR-0008](../../docs/adr/0008-framework-bindings-no-builtin-ui.md) and [`docs/usage.md`](../../docs/usage.md).
