# `@jse-editor/react-shadcn`

面向 React 的 **shadcn/ui 风格** renderer set，以及包装后的 `JsonSchemaEditor` / `SchemaVisualEditor`。依赖 [`@jse-editor/react`](https://www.npmjs.com/package/@jse-editor/react)（框架 / 上下文；本包提供默认可编辑控件）。

现阶段为仿 shadcn 外观的自研 primitives，并非强制安装完整 shadcn/Radix 工具链。

## 安装

```bash
pnpm add @jse-editor/react @jse-editor/react-shadcn react react-dom
```

当前 **0.x** → npm `latest`。入口会 side-effect 引入样式；也可显式：

```ts
import "@jse-editor/react-shadcn/styles.css";
// 另有：./tokens.css · ./tailwind.css · ./shadcn.css
```

## 最短用法

React 使用 `schema` + `onSchemaChange`。

```tsx
import { useState } from "react";
import { JsonSchemaEditor, type JSONSchema } from "@jse-editor/react-shadcn";
import "@jse-editor/react-shadcn/styles.css";

export function App() {
  const [schema, setSchema] = useState<JSONSchema>({
    type: "object",
    properties: {
      username: { type: "string", title: "Username" },
    },
    required: ["username"],
  });

  return <JsonSchemaEditor schema={schema} onSchemaChange={setSchema} />;
}
```

需要默认控件集合时也可使用 `createDefaultEditorRenderers` / `createShadcnEditorRenderers`，再配合 `@jse-editor/react` 的壳自行组装。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jse-editor/react`](https://www.npmjs.com/package/@jse-editor/react) | 框架绑定（store / registry / 布局壳） |
| [`@jse-editor/core`](https://www.npmjs.com/package/@jse-editor/core) / [`@jse-editor/ui-schema`](https://www.npmjs.com/package/@jse-editor/ui-schema) | 传递依赖；本包 re-export 常用 API |
| [`@jse-editor/vue-nuxt`](https://www.npmjs.com/package/@jse-editor/vue-nuxt) | Vue 侧对等主题包 |

本包职责：默认 rank-1 renderers、type editors、primitives、编辑器 chrome、shadcn tokens。覆盖控件请用更高 rank 的宿主 `renderers`。

## 文档

- 文档站：[React 指南](https://superalibi.github.io/json-schema-editor/guides/react/) · [使用指南](https://superalibi.github.io/json-schema-editor/guides/usage/) · [React demos](https://superalibi.github.io/json-schema-editor/demos-react/) · [ADR-0008](https://superalibi.github.io/json-schema-editor/deep/adr/0008-framework-bindings-no-builtin-ui/)
- 仓库：[GitHub](https://github.com/superAlibi/json-schema-editor)
