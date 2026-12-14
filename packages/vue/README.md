# `@jse-editor/vue`

Vue 3 **框架绑定**：schema store 的 provide/inject、renderer registry 接线、属性展开状态、i18n 注入、路径 hooks，以及编辑器布局壳 / 插槽派发。

**无内置可编辑 UI。** 默认可编辑控件请用 [`@jse-editor/vue-nuxt`](https://www.npmjs.com/package/@jse-editor/vue-nuxt)，或自行传入 `EditorRendererEntry[]`（ADR-0008）。

## 安装

```bash
# 推荐：与主题包一起装（应用通常从 vue-nuxt 导入编辑器）
pnpm add @jse-editor/vue @jse-editor/vue-nuxt vue

# 仅自组 renderers 时
pnpm add @jse-editor/vue vue
```

peer：`vue >= 3.4`。当前 **0.x** → npm `latest`。

样式子路径（可选）：`@jse-editor/vue/styles.css`、`@jse-editor/vue/tailwind.css`。

## 最短用法

应用侧最短路径见 [`@jse-editor/vue-nuxt`](https://www.npmjs.com/package/@jse-editor/vue-nuxt)。本包直接用于 composables / 宿主接线：

```ts
import {
  createVueSchemaStore,
  provideSchemaStore,
  provideEditorRenderers,
  provideTranslation,
  resolveMessages,
} from "@jse-editor/vue";

const store = createVueSchemaStore({ type: "object", properties: {} });
provideSchemaStore(store);
provideEditorRenderers({ renderers: myRenderers /* EditorRendererEntry[] */ });
provideTranslation(() => resolveMessages({ locale: "zh" }));
```

也导出布局壳组件（`JsonSchemaEditor`、`SchemaVisualEditor`、`JsonSchemaPreview` 等），但具体控件仍依赖你传入的 `renderers` 或主题包包装器。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jse-editor/core`](https://www.npmjs.com/package/@jse-editor/core) | 领域 store / 校验 / i18n |
| [`@jse-editor/ui-schema`](https://www.npmjs.com/package/@jse-editor/ui-schema) | registry 契约（本包 re-export 常用 API） |
| [`@jse-editor/vue-nuxt`](https://www.npmjs.com/package/@jse-editor/vue-nuxt) | Nuxt UI 风格默认 renderer set + 包装后的 `JsonSchemaEditor` |
| [`@jse-editor/react`](https://www.npmjs.com/package/@jse-editor/react) | React 对等绑定（**不要**与 Vue 包同装） |

## 文档

- 文档站：[Vue 指南](https://superalibi.github.io/json-schema-editor/guides/vue/) · [使用指南](https://superalibi.github.io/json-schema-editor/guides/usage/) · [Vue demos](https://superalibi.github.io/json-schema-editor/demos/) · [ADR-0008](https://superalibi.github.io/json-schema-editor/deep/adr/0008-framework-bindings-no-builtin-ui/)
- 仓库：[GitHub](https://github.com/superAlibi/json-schema-editor)
