# `@jse/vue-shadcn`

shadcn/ui-styled **custom** `keyInput` / `titleInput` renderers for `@jse/vue` (tester rank 2).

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

Or merge renderers only:

```ts
import { createShadcnRenderers } from "@jse/vue-shadcn";

const renderers = createShadcnRenderers();
// <JsonSchemaEditor :renderers="renderers" />
```

| Slot | Default (`@jse/vue`) | Custom (`@jse/vue-shadcn`) |
| --- | --- | --- |
| `keyInput` | `DefaultKeyInput` | `ShadcnKeyInput` |
| `titleInput` | `DefaultTitleInput` | `ShadcnTitleInput` |
