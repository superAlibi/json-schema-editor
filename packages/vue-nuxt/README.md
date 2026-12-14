# `@jse-editor/vue-nuxt`

面向 Vue 的 **Nuxt UI 风格** renderer set，以及包装后的 `JsonSchemaEditor` / `SchemaVisualEditor`。依赖 [`@jse-editor/vue`](https://www.npmjs.com/package/@jse-editor/vue)（框架 / 上下文；本包提供默认可编辑控件）。

不要求宿主必须是 Nuxt 应用；peer 为 `vue >= 3.4`。

## 安装

```bash
pnpm add @jse-editor/vue @jse-editor/vue-nuxt vue
```

当前 **0.x** → npm `latest`。入口会 side-effect 引入样式；也可显式：

```ts
import "@jse-editor/vue-nuxt/styles.css";
// 另有：./tokens.css · ./tailwind.css · ./nuxtui.css
```

## 最短用法

`JsonSchemaEditor` 使用 `:schema` + `@update:schema`（**不是** `v-model`）。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaEditor, type JSONSchema } from "@jse-editor/vue-nuxt";
import "@jse-editor/vue-nuxt/styles.css";

const schema = ref<JSONSchema>({
  type: "object",
  properties: {
    username: { type: "string", title: "Username" },
  },
  required: ["username"],
});
</script>

<template>
  <JsonSchemaEditor :schema="schema" @update:schema="schema = $event" />
</template>
```

需要默认控件集合时也可使用 `createDefaultEditorRenderers` / `createNuxtEditorRenderers`，再配合 `@jse-editor/vue` 的壳自行组装。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jse-editor/vue`](https://www.npmjs.com/package/@jse-editor/vue) | 框架绑定（store / registry / 布局壳） |
| [`@jse-editor/core`](https://www.npmjs.com/package/@jse-editor/core) / [`@jse-editor/ui-schema`](https://www.npmjs.com/package/@jse-editor/ui-schema) | 传递依赖；本包 re-export 常用 API |
| [`@jse-editor/react-shadcn`](https://www.npmjs.com/package/@jse-editor/react-shadcn) | React 侧对等主题包 |

本包职责：默认 rank-1 renderers、type editors、primitives、编辑器 chrome、Nuxt UI tokens。覆盖控件请用更高 rank 的宿主 `renderers`。

## 文档

- 文档站：[Vue 指南](https://superalibi.github.io/json-schema-editor/guides/vue/) · [使用指南](https://superalibi.github.io/json-schema-editor/guides/usage/) · [Vue demos](https://superalibi.github.io/json-schema-editor/demos/) · [ADR-0008](https://superalibi.github.io/json-schema-editor/deep/adr/0008-framework-bindings-no-builtin-ui/)
- 仓库：[GitHub](https://github.com/superAlibi/json-schema-editor)
