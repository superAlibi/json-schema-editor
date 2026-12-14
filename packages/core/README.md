# `@jse-editor/core`

框架无关的 JSON Schema 领域层：类型与不可变操作、可观察 `SchemaStore`、JSON→Schema 推断、Ajv 校验、以及 `en` / `zh` 文案（`locale` + `messages` / `registerLocale`）。

不含 Vue / React。应用通常经框架包传递依赖即可；无头场景可直接安装本包。

## 安装

```bash
pnpm add @jse-editor/core
```

当前为 **0.x**，发布到 npm `latest`（无 alpha tag）。

## 最短用法

```ts
import {
  createSchemaStore,
  createFieldSchema,
  getRootType,
  applyRootType,
  en,
  zh,
} from "@jse-editor/core";

const store = createSchemaStore({ type: "object", properties: {} });

store.replaceSchema({
  type: "object",
  properties: {
    username: createFieldSchema({ name: "username", type: "string", title: "Username" }),
  },
  required: ["username"],
});

const snapshot = store.getSnapshot();
const root = getRootType(snapshot);
store.replaceSchema(applyRootType(snapshot, "object"));
// 文案：en / zh；或 registerLocale / resolveMessages
```

根 schema type 控制面在本包（`getRootType` / `applyRootType` / `resolveRootTypeControl` / `SchemaStore.setRootType`）；框架绑定只接线。产出的数据 schema **不得**带 `ui:*`。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jse-editor/ui-schema`](https://www.npmjs.com/package/@jse-editor/ui-schema) | 插槽 / renderer registry 契约（依赖本包） |
| [`@jse-editor/vue`](https://www.npmjs.com/package/@jse-editor/vue) / [`@jse-editor/react`](https://www.npmjs.com/package/@jse-editor/react) | 框架绑定 |
| [`@jse-editor/vue-nuxt`](https://www.npmjs.com/package/@jse-editor/vue-nuxt) / [`@jse-editor/react-shadcn`](https://www.npmjs.com/package/@jse-editor/react-shadcn) | 默认可编辑 UI（主题 / renderer set） |

文档站（`@jse-editor/docs`）**不上 npm**，仅作站点发布。

## 文档

- 文档站：[使用指南](https://superalibi.github.io/json-schema-editor/guides/usage/) · [架构](https://superalibi.github.io/json-schema-editor/deep/architecture/) · [根 type Spec](https://superalibi.github.io/json-schema-editor/deep/specs/root-type/) · [i18n Spec](https://superalibi.github.io/json-schema-editor/deep/specs/i18n/)
- 仓库：[GitHub](https://github.com/superAlibi/json-schema-editor) · [`docs/usage.md`](https://github.com/superAlibi/json-schema-editor/blob/main/docs/usage.md)
