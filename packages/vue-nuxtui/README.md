# `@jse/vue-nuxtui`

> **Deprecated as product surface** ([ADR-0007](../../docs/adr/0007-no-official-themes-keep-ui-schema.md), [ADR-0008](../../docs/adr/0008-framework-bindings-no-builtin-ui.md)): no official theme packs; framework bindings ship without a UI kit. Prefer external theme libraries / host `renderers`. Package may be removed in a follow-up.

Nuxt UI-styled **custom** `keyInput` / `titleInput` renderers for `@jse/vue` (tester rank 2). Historical example only.

Inspired by [Nuxt UI](https://ui.nuxt.com/) `UInput` (outline ring, emerald `#00DC82`) — without requiring Nuxt or `@nuxt/ui`.

## Install

```bash
pnpm add @jse/vue-nuxtui
```

## Usage

```vue
<script setup lang="ts">
import { JsonSchemaEditor } from "@jse/vue";
import { nuxtUiEditorTheme } from "@jse/vue-nuxtui";
import "@jse/vue/styles.css";
import "@jse/vue-nuxtui/styles.css";
</script>

<template>
  <div class="jse-nuxtui">
    <JsonSchemaEditor :theme-preset="nuxtUiEditorTheme" />
  </div>
</template>
```

Or merge renderers only:

```ts
import { createNuxtUiRenderers } from "@jse/vue-nuxtui";

const renderers = createNuxtUiRenderers();
// <JsonSchemaEditor :renderers="renderers" />
```

| Slot | Default (`@jse/vue`) | Custom (`@jse/vue-nuxtui`) |
| --- | --- | --- |
| `keyInput` | `DefaultKeyInput` | `NuxtUiKeyInput` |
| `titleInput` | `DefaultTitleInput` | `NuxtUiTitleInput` |
