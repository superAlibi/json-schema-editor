# `@jse-editor/ui-schema`

框架无关的 **编辑器 UI 契约**：JSON Forms 风格的 renderer registry（`tester` + `rank`）、插槽上下文类型，以及可选的 `EditorThemePreset`（tokens / classes / 追加 renderers）。

这是独立包，**不是**官方 theme 包，也不并入 `@jse-editor/core`（ADR-0007）。宿主或主题包用它注册控件；框架包负责 provide/inject 或 Context。

## 安装

```bash
pnpm add @jse-editor/ui-schema
```

多数应用经 `@jse-editor/vue` / `@jse-editor/react`（或其主题包）传递依赖；自定义 renderer 时可直接从此包（或框架包 re-export）导入。

当前为 **0.x**，发布到 npm `latest`。

## 最短用法

```ts
import {
  defineRendererEntry,
  createRendererRegistry,
  dispatchRenderer,
  isSlot,
  rankWith,
} from "@jse-editor/ui-schema";

const entry = defineRendererEntry({
  name: "catalogKey",
  renderer: MyKeyInput, // 由宿主提供的组件
  tester: rankWith(5, isSlot("keyInput")),
  defaultOptions: { prefix: "biz_" },
});

const registry = createRendererRegistry({ initial: [entry] });
const resolved =
  registry.dispatch({
    slot: "keyInput",
    path: ["properties", "username"],
    schema: { type: "string" },
  }) ??
  dispatchRenderer(registry.list(), {
    slot: "keyInput",
    path: ["properties", "username"],
    schema: { type: "string" },
  });
```

派发取 tester 最高分（`-1` = 不适用）；同分偏好后注册项。用更高 rank 覆盖同槽位默认控件。内置 tester 还包括 `and` / `or` / `not`、`fieldTypeIs`、`schemaTypeIs`、`schemaHasRef`、`always` 等。

槽位概览：属性行可选父槽 `label` → 子槽 `keyInput` / `titleInput` / `typeSelector` / `requiredToggle` / `deleteButton`；同级 `typePanel`（如 `stringFormat`）。

## 相关包

| 包 | 关系 |
| --- | --- |
| [`@jse-editor/core`](https://www.npmjs.com/package/@jse-editor/core) | 领域类型与 store（本包依赖） |
| [`@jse-editor/vue`](https://www.npmjs.com/package/@jse-editor/vue) / [`@jse-editor/react`](https://www.npmjs.com/package/@jse-editor/react) | 接线 registry，无内置可编辑控件 |
| [`@jse-editor/vue-nuxt`](https://www.npmjs.com/package/@jse-editor/vue-nuxt) / [`@jse-editor/react-shadcn`](https://www.npmjs.com/package/@jse-editor/react-shadcn) | 默认 rank-1 renderer set |

## 文档

- 文档站：[自定义组件](https://superalibi.github.io/json-schema-editor/guides/custom-components/) · [renderer-registry Spec](https://superalibi.github.io/json-schema-editor/deep/specs/renderer-registry/) · [ADR-0001](https://superalibi.github.io/json-schema-editor/deep/adr/0001-jsonforms-style-renderer-registry/) · [ADR-0007](https://superalibi.github.io/json-schema-editor/deep/adr/0007-no-official-themes-keep-ui-schema/)
- 仓库：[GitHub](https://github.com/superAlibi/json-schema-editor)
