# `@jse/vue-nuxtui`

Nuxt UI-styled **custom** `keyInput` / `titleInput` widgets for `@jse/vue`.

The default editor (`@jse/vue`) ships dependency-free `JseInput` fallbacks. This package is an optional theme pack inspired by [Nuxt UI](https://ui.nuxt.com/) `UInput` (outline ring, emerald primary `#00DC82`) — without requiring Nuxt or `@nuxt/ui`.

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

Or inject widgets only:

```ts
import { createNuxtUiWidgets } from "@jse/vue-nuxtui";

const components = createNuxtUiWidgets();
// <JsonSchemaEditor :components="components" />
```

## What's customizable

| Slot | Default (`@jse/vue`) | Custom (`@jse/vue-nuxtui`) |
| --- | --- | --- |
| `keyInput` | `DefaultKeyInput` → `JseInput` | `NuxtUiKeyInput` |
| `titleInput` | `DefaultTitleInput` → `JseInput` | `NuxtUiTitleInput` |
