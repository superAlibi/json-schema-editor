# 使用指南

面向 `@jse/vue` 集成方：安装、快速开始、基本编辑、以及 JSON Forms 风格的 renderer 扩展。架构全景见 [`architecture.md`](./architecture.md)；注册与派发契约见 [`specs/renderer-registry.md`](./specs/renderer-registry.md) 与 [ADR-0001](./adr/0001-jsonforms-style-renderer-registry.md)。

> **API 注意：** 扩展点是 `{ renderer, tester }[]`（`defineRendererEntry` + `rankWith` / `isSlot`）。仓库已废弃 RJSF 式 `widgets` / `fields` map 与 `ui:keyWidget` 等命名槽位绑定，请勿再按旧文档使用 `:components` / `:registry`。

---

## 1. 安装与依赖

当前包以 monorepo workspace 形式发布（`pnpm`）。消费端最小依赖：

| 包 | 角色 | 说明 |
| --- | --- | --- |
| `@jse/vue` | Vue 3 编辑器宿主 | peer：`vue >= 3.4`；再导出常用 `@jse/core` / `@jse/ui-schema` API |
| `@jse/core` | 无头 JSON Schema 领域 | 经 `@jse/vue` 传递依赖即可 |
| `@jse/ui-schema` | UI 定义 + renderer registry | 经 `@jse/vue` 传递依赖即可；也可直接 `import { defineRendererEntry, … } from "@jse/ui-schema"` |
| `@jse/vue-shadcn` / `@jse/vue-nuxtui` | 可选主题包 | 覆盖 `keyInput` / `titleInput`（rank 2） |

```bash
# 应用侧（workspace 或已发布包）
pnpm add @jse/vue vue

# 可选主题
pnpm add @jse/vue-shadcn
# 或
pnpm add @jse/vue-nuxtui
```

样式入口（按需其一）：

```ts
import "@jse/vue/styles.css";   // 完整编辑器样式 + tokens
import "@jse/vue/tokens.css";   // 仅 --jse-* 变量
import "@jse/vue/tailwind.css"; // Tailwind v4 @theme 映射
```

本仓库本地开发：

```bash
pnpm install
pnpm dev        # apps/playground → http://0.0.0.0:5173
pnpm typecheck && pnpm test && pnpm build
```

---

## 2. 快速开始

`JsonSchemaEditor` 使用 `:schema` + `@update:schema`（**不是** `v-model`）。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaEditor, type JSONSchema } from "@jse/vue";
import "@jse/vue/styles.css";

const schema = ref<JSONSchema>({
  type: "object",
  properties: {
    username: { type: "string", title: "Username" },
    age: { type: "integer", minimum: 0, title: "Age" },
    role: {
      type: "string",
      title: "Role",
      // 产品 Choice = 带标签的 oneOf（const + title），不是裸 enum 关键字主路径
      oneOf: [
        { const: "admin", title: "Administrator" },
        { const: "editor", title: "Editor" },
        { const: "viewer", title: "Viewer" },
      ],
    },
    paymentMethod: {
      title: "Payment",
      // 真组合子 oneOf：任意分支 schema
      oneOf: [
        { type: "object", title: "Card", properties: { last4: { type: "string" } } },
        { type: "object", title: "Bank", properties: { iban: { type: "string" } } },
      ],
    },
  },
  required: ["username"],
});
</script>

<template>
  <JsonSchemaEditor
    :schema="schema"
    @update:schema="schema = $event"
  />
</template>
```

仅需可视化树、不要右侧 JSON 面板时，可用 `SchemaVisualEditor`，或对 `JsonSchemaEditor` 设 `:show-json-editor="false"`。

---

## 3. 基本编辑用法

### 3.1 `JsonSchemaEditor` 常用 props

| Prop | 默认 | 作用 |
| --- | --- | --- |
| `schema` | `{ type: "object", properties: {} }` | 受控数据 schema |
| `readOnly` | `false` | 只读 |
| `showJsonEditor` | `true` | 右侧 JSON 源码面板 |
| `showFullscreen` | `true` | 全屏切换 |
| `renderers` | — | 追加的 renderer entries（排在 defaults + theme 之后） |
| `editorUiSchema` | — | 路径级 `EditorUiSchema`（`ui:renderer` / `ui:options` 等） |
| `theme` / `themePreset` | — | Tailwind class 覆盖 / 完整主题包 |
| `enableEnumType` | `true` | 是否暴露产品 Choice（UI `enum`） |
| `disabledFieldTypes` | `[]` | 从类型选择器隐藏的类型，如 `['boolean','allOf']` |
| `hidePropertyMeta` | — | 隐藏属性行内置 title/description 元信息控件 |

事件：`update:schema`。

### 3.2 字段类型双模式（重要）

UI 字段类型**不是**与每个 JSON Schema 关键字 1:1：

| UI 类型 | 存储含义 | 编辑器 |
| --- | --- | --- |
| **`enum`**（产品 Choice） | 带标签的 `oneOf`：`{ const, title?, description? }` | `OneOfEditor` |
| **`oneOf` / `anyOf` / `allOf`** | 真组合子（任意分支 schema） | `CombinatorEditor` |
| `string` / `number` / `integer` / … | 普通类型 schema | 各类型编辑器 |
| `ref` | `$ref` | `RefEditor` |

检测逻辑（`deriveEditorFieldType`）：仅含 const 的 `oneOf`（或遗留裸 `enum` 读兼容）在 `enableEnumType` 为 true 时映射为 UI `enum`；否则组合子关键字优先。可用 `:enable-enum-type="false"` 关掉 Choice 而不影响组合子。

### 3.3 i18n

```ts
import { en, zh, provideTranslation } from "@jse/vue";

provideTranslation(() => zh); // 或 en；也可按 locale 切换
```

### 3.4 主题

```vue
<script setup lang="ts">
import { JsonSchemaEditor } from "@jse/vue";
import { shadcnEditorTheme } from "@jse/vue-shadcn";
import "@jse/vue/styles.css";
import "@jse/vue-shadcn/styles.css";
</script>

<template>
  <div class="jse-shadcn">
    <JsonSchemaEditor
      :schema="schema"
      :theme-preset="shadcnEditorTheme"
      @update:schema="schema = $event"
    />
  </div>
</template>
```

- 纯 CSS：覆盖 `--jse-*`，或切换 `.dark` / `[data-theme="dark"]`。
- Tailwind v4：引入 `@jse/vue/tailwind.css`，传 `:theme="{ root: '…', header: '…' }"`。
- 主题包通过 `EditorThemePreset.renderers` 注入更高 rank 的 entries，**不是**旧的 `registry.widgets` map。

Playground 演示见 [`apps/playground/README.md`](../apps/playground/README.md)。

---

## 4. 扩展：自定义 renderer / typeSelector

### 4.1 心智模型

1. 用 `defineRendererEntry` 声明 `{ name, renderer, tester, propsSchema? }`。
2. `tester` 对 `EditorRenderContext` 打分；`-1` 不适用；**最高 rank 胜出**；并列时**后注册优先**。
3. 路径 `EditorUiSchema` 可用 `"ui:renderer": "<entry.name>"` **按名强制**，忽略 tester。
4. 内置 defaults 通常为 rank `1`；主题包 rank `2`；应用覆盖建议 `≥ 5`。

可用 slot：`keyInput` | `titleInput` | `oneOfInput` | `typeSelector` | `field`。

```ts
import { defineRendererEntry, isSlot, rankWith, optionIs, and } from "@jse/ui-schema";
// 也可从 @jse/vue 再导出导入
```

### 4.2 自定义 `keyInput`（含 `propsSchema`）

```ts
import { defineRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { markRaw } from "vue";
import DictKeySelect from "./DictKeySelect.vue";

const customRenderers = [
  defineRendererEntry({
    name: "dictKey",
    title: "Dict Key Selector",
    renderer: markRaw(DictKeySelect),
    tester: rankWith(5, isSlot("keyInput")),
    propsSchema: {
      type: "object",
      properties: {
        prefix: { type: "string" },
        catalogGroup: {
          type: "string",
          oneOf: [
            { const: "user", title: "User" },
            { const: "commerce", title: "Commerce" },
          ],
        },
        allowCustom: { type: "boolean", default: true },
      },
      required: ["catalogGroup"],
    },
    defaultOptions: { catalogGroup: "user", allowCustom: true },
  }),
];

const editorUiSchema = {
  "ui:options": { catalogGroup: "user", allowCustom: true },
  // 可选：强制某路径使用该 entry
  // userId: { "ui:renderer": "dictKey" },
};
```

```vue
<JsonSchemaEditor
  :schema="schema"
  :renderers="customRenderers"
  :editor-ui-schema="editorUiSchema"
  @update:schema="schema = $event"
/>
```

组件接收 [`KeyInputContext`](../packages/ui-schema/src/types.ts)：`modelValue`、`onUpdate(newKey)`、`uiOptions`、可选 `onUpdateMeta`（写 `schema.title` / `description`）等。经 `:renderers` / `:theme-preset` 注入的组件会在 `provideEditorRenderers` 内自动 `markRaw()`；自行组装列表时仍建议 `markRaw`。

### 4.3 自定义 `typeSelector`

```ts
import { defineRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { markRaw } from "vue";
import PillTypeSelector from "./PillTypeSelector.vue";

const typeRenderers = [
  defineRendererEntry({
    name: "pillType",
    renderer: markRaw(PillTypeSelector),
    tester: rankWith(5, isSlot("typeSelector")),
    propsSchema: {
      type: "object",
      properties: {
        dense: { type: "boolean", default: false },
      },
    },
  }),
];
```

组件实现 [`TypeSelectorContext`](../packages/ui-schema/src/types.ts)：用 `options` 渲染可选 `EditorFieldType`，经 `onUpdate(nextType)` 提交。完整示例见 playground 的 `PillTypeSelector.vue`。

强制全局类型选择器：

```ts
const editorUiSchema = {
  "ui:renderer": "pillType",
  "ui:options": { dense: true },
};
```

### 4.4 自定义 `oneOfInput`（原子批量更新）

Choice / 字典导入应**整表**调用 `onUpdate(nextOptions)`，一次 `store.updateProperty`，避免大批量写入触发 store 防循环限速。

```ts
defineRendererEntry({
  name: "dictOneOf",
  renderer: markRaw(DictOneOfImporter),
  // 仅当 ui:options 带 preset 时匹配
  tester: rankWith(5, isSlot("oneOfInput"), optionIs("preset")),
  defaultOptions: { preset: "countries" },
});
```

路径绑定示例（用 `ui:options` 触发 tester；**不要**对仅服务单一 slot 的 entry 写路径级 `ui:renderer`，否则会忽略 tester，把同一路径上的 `typeSelector` 等也强行换成该组件）：

```ts
const editorUiSchema = {
  country: {
    "ui:options": { preset: "countries" },
  },
};
```

### 4.5 `EditorUiSchema` 指令（现行）

| 指令 | 作用 |
| --- | --- |
| `ui:renderer` | 按 entry `name` 强制选用 |
| `ui:options` | 传给组件；有 `propsSchema` 时可被校验 |
| `ui:readonly` / `ui:placeholder` / `ui:classNames` | 路径 UX |
| `ui:globalOptions` | 全局选项 |
| `ui:hidePropertyMeta` | 隐藏内置 title/description 控件 |
| `"*"` | 通配子路径 |

**不再支持：** `ui:keyWidget` / `ui:titleWidget` / `ui:oneOfWidget` / `ui:typeWidget`。

### 4.6 推荐用法 vs `UiSchemaEditor` / propsSchema

**推荐（第三方 / playground 路径）**

1. **自定义组件自管状态与参数**（选项、字典、开关等放在宿主页面或业务 store，不要指望编辑器用 `EditorUiSchema` 回写再驱动组件）。
2. 用 `defineRendererEntry` + `:renderers` 注册控件；框架在渲染时通过 **provide / inject**（`provideEditorRenderers` 等）下发 `EditorRenderContext`（`modelValue`、`onUpdate`、`uiOptions`、slot 元数据）。
3. 需要路径级提示时，可仍传精简的 `editorUiSchema`（如某字段的 `ui:options` / `ui:renderer`），但这是**宿主写入的配置**，不是「用另一个 Schema 编辑器编辑 propsSchema 再写回 registry」的闭环。

**为何 playground 不再演示 EditorUiSchema 闭环**

曾有的 `/ui-loop` 示例会用 `UiSchemaEditor` + entry `propsSchema` 可视化编辑 `ui:options` 并写回，容易把「元编辑 UI 定义」误当成常规集成方式。真实接入方几乎总是：**自管参数 → 注册 renderer → 吃框架上下文**。因此 playground 只保留 `/schema`、`/preview` 第三方式示例，不再演示该闭环。

**可选能力（仍保留在库内）**

`UiSchemaEditor`、entry 上的 `propsSchema`、`validateOptions` / manifest 仍可用，适合自建「UI 定义编辑器」产品；细节见 [`architecture.md` §3](./architecture.md)。不要把 playground 缺页理解成 API 已删除。

---

## 5. 与参考框架的关系

本仓库是**可视化编写 JSON Schema** 的编辑器，不是通用「按 Schema 渲染业务表单」运行时。设计借鉴如下（版权与说明见根目录 [`NOTICE`](../NOTICE) 与 README [Attribution & License](../README.md#attribution--license)）：

| 项目 | 借鉴点 | 本仓库差异 |
| --- | --- | --- |
| [`gcasotti/jsonschema-builder-vue`](https://github.com/gcasotti/jsonschema-builder-vue) | Vue 侧 schema store 不变量、属性行 key + title UX | 抽成 `@jse/core`；无 PrimeVue 强依赖 |
| [`lovasoa/jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) | 组合子编辑、相关编辑行为 | Vue 适配 + 产品 Choice / 组合子双模式 |
| [`eclipsesource/jsonforms`](https://github.com/eclipsesource/jsonforms) | **renderer registry：`tester` + `rank`** | 用于 schema **编辑器**控件，并附加 `propsSchema` |
| [`rjsf-team/react-jsonschema-form`](https://github.com/rjsf-team/react-jsonschema-form) | 早期 UI Schema / widgets 思路 | **已切换**为 JSON Forms 风格 registry；勿按 RJSF widget map 集成 |

缺口跟踪：[`jsonjoy-builder-gap.md`](./jsonjoy-builder-gap.md)。决策背景：[ADR-0001](./adr/0001-jsonforms-style-renderer-registry.md)。

---

## 6. 相关链接

| 文档 | 内容 |
| --- | --- |
| [根 README](../README.md) | 包一览、快速示例、Attribution |
| [`architecture.md`](./architecture.md) | 分层、propsSchema、主题、多框架规划 |
| [`specs/renderer-registry.md`](./specs/renderer-registry.md) | Registry 行为需求 |
| [`apps/playground/README.md`](../apps/playground/README.md) | 交互演示入口 |
| [`packages/vue/README.md`](../packages/vue/README.md) | Vue 包短说明 |
| [`NOTICE`](../NOTICE) | 第三方版权与灵感来源 |
