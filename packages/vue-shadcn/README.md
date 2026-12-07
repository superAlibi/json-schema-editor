# `@jse/vue-shadcn`

shadcn/ui-styled **custom** `keyInput` / `titleInput` widgets for `@jse/vue`.

The default editor (`@jse/vue`) ships dependency-free `JseInput` fallbacks. This package is the **custom** verification layer: drop-in shadcn-inspired inputs via `themePreset` or `:components`.

## Install

```bash
pnpm add @jse/vue-shadcn
```

## Usage

```vue
<script setup lang="ts">
import { JsonSchemaEditor } from "@jse/vue";
import { shadcnEditorTheme } from "@jse/vue-shadcn";
import "@jse/vue/styles.css";
import "@jse/vue-shadcn/styles.css";
</script>

<template>
  <div class="jse-shadcn">
    <JsonSchemaEditor :theme-preset="shadcnEditorTheme" />
  </div>
</template>
```

Or inject widgets only:

```ts
import { createShadcnWidgets } from "@jse/vue-shadcn";

const components = createShadcnWidgets();
// <JsonSchemaEditor :components="components" />
```

## What's customizable

| Slot | Default (`@jse/vue`) | Custom (`@jse/vue-shadcn`) |
| --- | --- | --- |
| `keyInput` | `DefaultKeyInput` → `JseInput` | `ShadcnKeyInput` |
| `titleInput` | `DefaultTitleInput` → `JseInput` | `ShadcnTitleInput` |
