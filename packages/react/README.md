# `@jse-editor/react`

React **框架绑定**：schema store Context、renderer registry 接线、属性展开状态、i18n 注入、路径 hooks，以及编辑器布局壳 / 插槽派发。

**无内置可编辑 UI。** 默认可编辑控件请用 [`@jse-editor/react-shadcn`](https://www.npmjs.com/package/@jse-editor/react-shadcn)，或自行传入 `EditorRendererEntry[]`（ADR-0008）。

## 安装

```bash
# 推荐：与主题包一起装（应用通常从 react-shadcn 导入编辑器）
pnpm add @jse-editor/react @jse-editor/react-shadcn react react-dom

# 仅自组 renderers 时
pnpm add @jse-editor/react react react-dom
```

peer：`react` / `react-dom` `>= 18`。当前 **0.x** → npm `latest`。

样式子路径（可选）：`@jse-editor/react/styles.css`、`@jse-editor/react/tailwind.css`。

## 最短用法

应用侧最短路径见 [`@jse-editor/react-shadcn`](https://www.npmjs.com/package/@jse-editor/react-shadcn)。本包直接用于 hooks / Provider：

```tsx
import type { ReactNode } from "react";
import {
  createReactSchemaStore,
  SchemaStoreProvider,
  EditorRenderersProvider,
  TranslationProvider,
  resolveMessages,
} from "@jse-editor/react";

const store = createReactSchemaStore({ type: "object", properties: {} });

export function App({ children }: { children: ReactNode }) {
  return (
    <SchemaStoreProvider store={store}>
      <EditorRenderersProvider renderers={myRenderers /* EditorRendererEntry[] */}>
        <TranslationProvider translation={resolveMessages({ locale: "zh" })}>
          {children}
        </TranslationProvider>
      </EditorRenderersProvider>
    </SchemaStoreProvider>
  );
}
```

也导出布局壳（`JsonSchemaEditor`、`SchemaVisualEditor`、`JsonSchemaPreview` 等）；具体控件仍依赖 `renderers` 或主题包包装器。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jse-editor/core`](https://www.npmjs.com/package/@jse-editor/core) | 领域 store / 校验 / i18n |
| [`@jse-editor/ui-schema`](https://www.npmjs.com/package/@jse-editor/ui-schema) | registry 契约（本包 re-export 常用 API） |
| [`@jse-editor/react-shadcn`](https://www.npmjs.com/package/@jse-editor/react-shadcn) | shadcn 风格默认 renderer set + 包装后的 `JsonSchemaEditor` |
| [`@jse-editor/vue`](https://www.npmjs.com/package/@jse-editor/vue) | Vue 对等绑定（**不要**与 React 包同装） |

## 文档

- 文档站：[React 指南](https://superalibi.github.io/json-schema-editor/guides/react/) · [使用指南](https://superalibi.github.io/json-schema-editor/guides/usage/) · [React demos](https://superalibi.github.io/json-schema-editor/demos-react/) · [ADR-0008](https://superalibi.github.io/json-schema-editor/deep/adr/0008-framework-bindings-no-builtin-ui/)
- 仓库：[GitHub](https://github.com/superAlibi/json-schema-editor)
