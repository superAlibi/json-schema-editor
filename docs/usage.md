# 使用指南

按你使用的 UI 框架进入对应章节安装与接入；**不要**同时安装 `@jse-editor/vue` 与 `@jse-editor/react`。共享的 `@jse-editor/core` / `@jse-editor/ui-schema` 一般由框架包传递依赖即可。架构全景见 [`architecture.md`](./architecture.md)；注册与派发契约见 [`specs/renderer-registry.md`](./specs/renderer-registry.md) 与 [ADR-0001](./adr/0001-jsonforms-style-renderer-registry.md)。框架范围见 [ADR-0003](./adr/0003-framework-bindings-scope.md)（**不做 Astro**）。无官方 theme 见 [ADR-0007](./adr/0007-no-official-themes-keep-ui-schema.md)；框架包无内置 UI、外观来自外部主题库 / 宿主 `renderers` 见 [ADR-0008](./adr/0008-framework-bindings-no-builtin-ui.md)。

| 你用的框架 | 安装这些包 | 章节 |
| --- | --- | --- |
| Vue 3 | `@jse-editor/vue` + `@jse-editor/vue-nuxt` | [§1 Vue](#1-vue) |
| React 18 / 19 | `@jse-editor/react` + `@jse-editor/react-shadcn` | [§2 React](#2-react) |

文档站侧栏提供独立的 Vue / React 入口页；本页在 GitHub 上可读完整正文。

---

## 1. Vue

框架包：`@jse-editor/vue`。默认可编辑 UI：`@jse-editor/vue-nuxt`（Nuxt UI renderer set）。

### 1.1 安装与依赖

| 包 | 角色 | 说明 |
| --- | --- | --- |
| `@jse-editor/vue` | Vue 3 框架绑定 + 布局壳 | peer：`vue >= 3.4`；store / registry / 上下文；编辑器壳与插槽派发；**无**具体控件（[ADR-0008](./adr/0008-framework-bindings-no-builtin-ui.md)） |
| `@jse-editor/vue-nuxt` | Nuxt UI renderer set | 包装后的 `JsonSchemaEditor`、`AddFieldButton`、type editors、默认 renderers、样式；依赖 `@jse-editor/vue` |
| `@jse-editor/core` | 无头 JSON Schema 领域 | 经框架包传递依赖即可 |
| `@jse-editor/ui-schema` | 插槽契约 + renderer registry | 也可直接 `import { defineRendererEntry, … } from "@jse-editor/ui-schema"`（见 [ADR-0007](./adr/0007-no-official-themes-keep-ui-schema.md)） |

```bash
pnpm add @jse-editor/vue @jse-editor/vue-nuxt vue
```

> 应用侧通常只从 `@jse-editor/vue-nuxt` 导入编辑器（它会带上 `@jse-editor/vue`）。需要自组 UI 时只装 `@jse-editor/vue` 并传入自己的 `renderers`。历史上的 `@jse-editor/vue-shadcn` / `@jse-editor/vue-nuxtui` / `packages/themes` 已删除。

样式（`@jse-editor/vue-nuxt` 入口已 side-effect 引入；也可显式）：

```ts
import "@jse-editor/vue-nuxt/styles.css";
```

本仓库本地开发（`pnpm install` / `pnpm docs` 等）见仓库根目录 `README.md`。

### 1.2 快速开始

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

只需要黑底 JSON 预览（高亮 + 行号）时，可单独使用 `JsonSchemaPreview`：

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaPreview, type JSONSchema } from "@jse-editor/vue-nuxt";
import "@jse-editor/vue-nuxt/styles.css";

const schema = ref<JSONSchema>({ type: "object", properties: {} });
</script>

<template>
  <JsonSchemaPreview v-model:schema="schema" class="h-[28rem]" />
  <!-- 只读预览：:read-only="true" -->
</template>
```

### 1.3 i18n（Vue）

可选注入：`locale` + 部分 `messages`（或 `registerLocale`），缺省英文。契约见 [ADR-0004](./adr/0004-i18n-external-control.md) 与 [Spec: i18n](./specs/i18n.md)。

```ts
import {
  provideTranslation,
  resolveMessages,
  registerLocale,
} from "@jse-editor/vue";

// 推荐：按 locale 解析，再用 messages 覆盖个别键
provideTranslation(() =>
  resolveMessages({
    locale: "zh",
    messages: { fieldAddNewButton: "新增字段" },
  }),
);

// 自定义语言：启动时注册一次
registerLocale("ja", { fieldAddNewButton: "フィールドを追加" });
```

```vue
<!-- 编辑器根 props（覆盖祖先 provide，仅本子树） -->
<JsonSchemaEditor locale="zh" :messages="{ schemaEditorTitle: '我的编辑器' }" />
```

### 1.4 外观与壳样式

`@jse-editor/vue` **不**绑定 UI；默认可编辑外观来自 `@jse-editor/vue-nuxt`（Nuxt UI）。推荐路径：

1. **默认皮肤**：安装 `@jse-editor/vue-nuxt`，使用其 `JsonSchemaEditor` / `createDefaultEditorRenderers`。
2. **覆盖控件**：用宿主 UI 组件写自定义 renderer，经 `:renderers` 以更高 rank 覆盖（见 §4）。
3. **壳 chrome（可选）**：覆盖 `--jse-*`，或引入 `@jse-editor/vue-nuxt/tailwind.css` 后传 `:theme="{ root: '…', header: '…' }"`。

交互演示：`pnpm docs` → `/demos/`（仅 `@jse-editor/vue-nuxt`）。

### 1.5 接下来

- 编辑行为、Choice vs combinator、常用 props → [§3](#3-基本编辑用法)
- 自定义控件 / 外观覆盖 → [§4](#4-扩展自定义-renderer--typeselector--typepanel)
- 路径 hooks → [§4.3](#43-vue-路径查询-hooks)

---

## 2. React

框架包：`@jse-editor/react`。默认可编辑 UI：`@jse-editor/react-shadcn`（shadcn/ui renderer set）。

### 2.1 安装与依赖

| 包 | 角色 | 说明 |
| --- | --- | --- |
| `@jse-editor/react` | React 18/19 框架绑定 + 布局壳 | peer：`react` / `react-dom` `>= 18`；store / registry / 上下文；编辑器壳与插槽派发；**无**具体控件（[ADR-0008](./adr/0008-framework-bindings-no-builtin-ui.md)） |
| `@jse-editor/react-shadcn` | shadcn/ui renderer set | 包装后的 `JsonSchemaEditor`、`AddFieldButton`、type editors、默认 renderers、样式；依赖 `@jse-editor/react` |
| `@jse-editor/core` | 无头 JSON Schema 领域 | 经框架包传递依赖即可 |
| `@jse-editor/ui-schema` | 插槽契约 + renderer registry | 也可直接从 `@jse-editor/ui-schema` / `@jse-editor/react` 导入（见 [ADR-0007](./adr/0007-no-official-themes-keep-ui-schema.md)） |

```bash
pnpm add @jse-editor/react @jse-editor/react-shadcn react react-dom
```

样式（`@jse-editor/react-shadcn` 入口已 side-effect 引入；也可显式）：

```ts
import "@jse-editor/react-shadcn/styles.css";
```

> 应用侧通常只从 `@jse-editor/react-shadcn` 导入编辑器。需要自组 UI 时只装 `@jse-editor/react` 并传入自己的 `renderers`。

### 2.2 快速开始

React 使用 `schema` + `onSchemaChange`（Context 替代 provide/inject；同一套 registry 槽位）。

```tsx
import { useState } from "react";
import {
  JsonSchemaEditor,
  defineRendererEntry,
  isSlot,
  rankWith,
  type JSONSchema,
} from "@jse-editor/react-shadcn";
import "@jse-editor/react-shadcn/styles.css";

const [schema, setSchema] = useState<JSONSchema>({
  type: "object",
  properties: { username: { type: "string" } },
  required: ["username"],
});

const renderers = [
  defineRendererEntry({
    name: "myKey",
    renderer: MyKeyInput,
    tester: rankWith(5, isSlot("keyInput")),
  }),
];

<JsonSchemaEditor
  schema={schema}
  renderers={renderers}
  onSchemaChange={setSchema}
/>;
```

最小可运行示例：文档站 React islands（`pnpm docs` → `/demos-react/`）。

### 2.3 i18n（React）

```tsx
import { TranslationProvider, resolveMessages, JsonSchemaEditor } from "@jse-editor/react-shadcn";

<TranslationProvider translation={resolveMessages({ locale: "zh" })}>
  <JsonSchemaEditor schema={schema} onSchemaChange={setSchema} />
</TranslationProvider>

<JsonSchemaEditor
  locale="zh"
  messages={{ fieldAddNewButton: "Add property" }}
  schema={schema}
  onSchemaChange={setSchema}
/>
```

契约同 Vue：见 [ADR-0004](./adr/0004-i18n-external-control.md) 与 [Spec: i18n](./specs/i18n.md)。

### 2.4 接下来

- 编辑行为与常用 props → [§3](#3-基本编辑用法)
- 自定义控件 → [§4](#4-扩展自定义-renderer--typeselector--typepanel)
- 交互示例：文档站 `/demos-react/`

---

## 3. 基本编辑用法

### 3.1 `JsonSchemaEditor` 常用 props

| Prop | 默认 | 作用 |
| --- | --- | --- |
| `schema` | `{ type: "object", properties: {} }` | 受控数据 schema |
| `rootType` | — | 受控根 schema 的 `EditorFieldType`（与 `schema` 协调；见 ADR-0006 / ADR-0009 / `docs/specs/root-type.md`）。可视化工具栏内置根 type 选择器；宿主仍可用自有 UI 绑定 |
| `readOnly` | `false` | 只读 |
| `showJsonEditor` | `true` | 右侧 JSON 源码面板 |
| `showFullscreen` | `true` | 全屏切换 |
| `toolbarActions` | — | 可视化工具栏 action 覆盖：`addField`（添加字段）/ `changeGroup`（修改分组=根 type）/ `toggleFullscreen`（全屏）；省略则保留默认。见 ADR-0010 / `docs/specs/visual-toolbar.md` |
| Vue `#toolbar` / `#toolbar-start` / `#toolbar-actions` / `#toolbar-end` | — | 自定义左侧可视化 `jse-toolbar`；scoped 参数为 `{ actions, state, components }` |
| React `renderToolbar` / `renderToolbarStart` / `renderToolbarActions` / `renderToolbarEnd` | — | 同上（render props） |
| `renderers` | — | 追加的 renderer entries（排在 defaults 之后） |
| `theme` / `themePreset` | — | 可选：壳 class 覆盖 / 宿主自组 tokens+classes+renderers（**非**官方主题包） |
| `enableEnumType` | `true` | 是否暴露产品 Choice（UI `enum`） |
| `disabledFieldTypes` | `[]` | 从类型选择器隐藏的类型，如 `['boolean','allOf']` |
| `hidePropertyMeta` | — | 隐藏属性行内置 title/description 元信息控件 |
| `stringFormats` | — | 自定义 string `format` 选项：传 **字符串** 追加一种；传 **数组** 覆盖全部内置。内置列表见 `@jse-editor/core` 的 `BUILTIN_STRING_FORMATS` |

事件 / 回调：Vue 为 `update:schema`、`update:rootType`；React 为 `onSchemaChange`、`onRootTypeChange`（根类型随 schema 提交而变化时）。

纯函数 / store API 在 `@jse-editor/core`：`getRootType`、`applyRootType`、`resolveRootTypeControl`、`SchemaStore.setRootType`（Vue/React 仅接线）。

```vue
<script setup lang="ts">
import { BUILTIN_STRING_FORMATS } from "@jse-editor/core";
import { JsonSchemaEditor } from "@jse-editor/vue-nuxt";
</script>

<template>
  <!-- 追加一种 -->
  <JsonSchemaEditor :string-formats="'phone'" />
  <!-- 覆盖为子集，或自行组合 builtins -->
  <JsonSchemaEditor :string-formats="['email', 'uri']" />
  <JsonSchemaEditor :string-formats="[...BUILTIN_STRING_FORMATS, 'phone']" />
</template>
```

### 3.2 字段类型双模式（重要）

UI 字段类型**不是**与每个 JSON Schema 关键字 1:1：

| UI 类型 | 存储含义 | 编辑器 |
| --- | --- | --- |
| **`enum`**（产品 Choice） | 带标签的 `oneOf`：`{ const, title?, description? }` | `OneOfEditor` |
| **`oneOf` / `anyOf` / `allOf`** | 真组合子（任意分支 schema） | `CombinatorEditor` |
| `string` / `number` / `integer` / … | 普通类型 schema | 各类型编辑器 |
| `ref` | `$ref` | `RefEditor` |

检测逻辑（`deriveEditorFieldType`）：仅含 const 的 `oneOf`（或遗留裸 `enum` 读兼容）在 `enableEnumType` 为 true 时映射为 UI `enum`；否则组合子关键字优先。可用 `:enable-enum-type="false"` 关掉 Choice 而不影响组合子。

i18n / 外观示例见上文 [§1 Vue](#1-vue) 与 [§2 React](#2-react)。

---

## 4. 扩展：自定义 renderer / typeSelector / typePanel

### 4.1 心智模型

1. 用 `defineRendererEntry` 声明 `{ name, renderer, tester, defaultOptions? }`。
2. `tester` 对 `EditorRenderContext` 打分；`-1` 不适用；**最高 rank 胜出**；并列时**后注册优先**。
3. **不**暴露路径级 `editorUiSchema` / `ui:*`；覆盖内置 = 注册更高 rank 的同 slot entry（路径细分可用 `pathEndsWith`）。
4. 内置功能 defaults 通常为 rank `1`；应用 / 宿主 UI 覆盖建议 `≥ 2`（常用 `≥ 5`）。

槽位树（包含关系；mermaid 图见 [ADR-0002 §1](./adr/0002-property-slot-hierarchy-and-type-panels.md#1-属性树--插槽层级)）：

```text
label                 ← 可选父槽：整块接管属性行 chrome（含展开符号）
├── expandSymbol      ← 仅未自定义 label 时可单独替换
├── keyInput
├── titleInput
├── typeSelector
├── requiredToggle
└── deleteButton
typePanel             ← 按 fieldType 展开的面板（与 label 同级）
└── stringFormat      ← string 面板内 format 控件（首批子槽）
```

**规则（展开符号）：**

- **未**自定义 `label`：`expandSymbol` 与其它行内子槽一样可单独用更高 rank 覆盖。
- **已**自定义 `label`：整块接管（**含展开符号**）；`LABEL_CHILD_SLOTS`（含 `expandSymbol`）**全部不派发**。若自定义 label 仍需展开，用 `PropertyLabelContext.expanded` / `canExpand` / `onToggleExpand`。

| Slot | Context 类型 | 自定义什么 | Playground |
| --- | --- | --- | --- |
| `label` | `PropertyLabelContext` | 整块属性行（含展开符号） | `/property-label` |
| `expandSymbol` | `ExpandSymbolContext` | 展开/收起符号（仅未自定义 label） | `/expand-symbol` |
| `keyInput` | `KeyInputContext` | 属性 key | `/key-input` |
| `titleInput` | `TitleInputContext` | 属性 title | `/title-input` |
| `typeSelector` | `TypeSelectorContext` | 类型选择器 | `/type-selector` |
| `requiredToggle` | `RequiredToggleContext` | 必填开关 | `/required-toggle` |
| `deleteButton` | `DeleteButtonContext` | 删除按钮 | `/delete-button` |
| `typePanel` | `TypePanelContext` | 按 type 的展开面板 | `/type-panel` 等 |
| `stringFormat` | `StringFormatContext` | string 面板内 format 控件 | `/string-formats` |

类型映射：`EditorSlotContextMap`（`@jse-editor/ui-schema` / `@jse-editor/vue` 均导出）。Vue 组件建议 `defineProps<EditorSlotContextMap["expandSymbol"]>()`（或具名 Context 类型）。

```ts
import { defineRendererEntry, isSlot, fieldTypeIs, rankWith, pathEndsWith } from "@jse-editor/ui-schema";
// 也可从 @jse-editor/vue 再导出导入
```

挂到指定槽 = `isSlot(...)`（`typePanel` 再叠 `fieldTypeIs`）。对照：

| 目标位置 | 推荐 `tester` |
| --- | --- |
| 整块属性行（含展开符号） | `rankWith(5, isSlot("label"))` |
| 仅展开符号 | `rankWith(5, isSlot("expandSymbol"))` |
| key | `rankWith(5, isSlot("keyInput"))` |
| title | `rankWith(5, isSlot("titleInput"))` |
| 类型选择器 | `rankWith(5, isSlot("typeSelector"))` |
| 必填开关 | `rankWith(5, isSlot("requiredToggle"))` |
| 删除按钮 | `rankWith(5, isSlot("deleteButton"))` |
| string 展开面板 | `rankWith(5, isSlot("typePanel"), fieldTypeIs("string"))` |
| Choice / enum 面板 | `rankWith(5, isSlot("typePanel"), fieldTypeIs("enum"))` |
| string 的 format 控件 | `rankWith(5, isSlot("stringFormat"))` |
| 仅某路径的 key | `rankWith(5, isSlot("keyInput"), pathEndsWith("country"))` |

### 4.2 各槽 Context / props 参数表

源类型：[`packages/ui-schema/src/types.ts`](../packages/ui-schema/src/types.ts)。下列字段即 Vue 组件 props（`uiOptions` 含 entry `defaultOptions`）。

#### `label` → `PropertyLabelContext`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `name` | `string` | 当前属性 key |
| `title` | `string` | `schema.title` |
| `description` | `string` | `schema.description` |
| `path` | `string[]` | 含属性名的完整路径 |
| `schema` | `JSONSchema` | 当前节点 schema |
| `fieldType` | `EditorFieldType` | 推导出的编辑器类型 |
| `typeOptions` | `EditorFieldType[]` | 可选类型列表 |
| `required` | `boolean` | 是否必填 |
| `existingKeys` | `string[]` | 同级其它 key（改名去重） |
| `expanded` | `boolean` | 展开区是否打开 |
| `canExpand` | `boolean` | 是否值得展开 |
| `readOnly?` | `boolean` | 只读 |
| `errorCount?` | `number` | 校验错误累计 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onRename` | `(newKey) => boolean \| void` | 改名；`false` 表示拒绝 |
| `onUpdateMeta` | `(meta) => void` | 写 title/description |
| `onTypeChange` | `(nextType) => void` | 改类型 |
| `onRequiredToggle` | `() => void` | 切换必填 |
| `onDelete` | `() => void` | 删除属性 |
| `onToggleExpand` | `() => void` | 切换展开（子槽已不派发，须自绘） |

```ts
defineRendererEntry({
  name: "compactLabel",
  renderer: markRaw(CompactPropertyLabel),
  tester: rankWith(5, isSlot("label")),
});
```

Playground：`/property-label`。无内置 `label` entry——只有宿主覆盖。

#### `expandSymbol` → `ExpandSymbolContext`

仅当**未**注册自定义 `label` 时派发。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `expanded` | `boolean` | 当前是否展开 |
| `canExpand` | `boolean` | `false` 时默认实现渲染对齐用占位 |
| `path` | `string[]` | 属性路径 |
| `readOnly?` | `boolean` | 只读 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onToggle` | `() => void` | 切换展开 |

```ts
defineRendererEntry({
  name: "textExpand",
  renderer: markRaw(TextExpandSymbol),
  tester: rankWith(5, isSlot("expandSymbol")),
});
```

Playground：`/expand-symbol`。

#### `keyInput` → `KeyInputContext`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `modelValue` | `string` | 当前 key 草稿 |
| `path` | `string[]` | 路径 |
| `mode` | `"create" \| "rename"` | 新建或重命名 |
| `existingKeys` | `string[]` | 同级已有 key |
| `disabled?` | `boolean` | 禁用 |
| `placeholder?` | `string` | 占位 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `title?` / `description?` | `string` | 旁路展示用 meta |
| `onUpdate` | `(newKey) => void` | 更新草稿 |
| `onUpdateMeta?` | `(meta) => void` | 写 title/description |
| `onCommit?` / `onCancel?` | `() => void` | 提交 / 取消 |

```ts
defineRendererEntry({
  name: "dictKey",
  renderer: markRaw(DictKeySelect),
  tester: rankWith(5, isSlot("keyInput")),
  defaultOptions: { catalogGroup: "user", allowCustom: true },
});
```

```vue
<JsonSchemaEditor
  :schema="schema"
  :renderers="customRenderers"
  @update:schema="schema = $event"
/>
```

Playground：`/key-input`。经 `:renderers`（及宿主自组 preset）注入的组件会在 `provideEditorRenderers` 内自动 `markRaw()`；自行组装列表时仍建议 `markRaw`。

#### `titleInput` → `TitleInputContext`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `modelValue` | `string` | 当前 title 草稿 |
| `path` | `string[]` | 路径 |
| `mode` | `"create" \| "edit"` | 模式 |
| `disabled?` | `boolean` | 禁用 |
| `placeholder?` | `string` | 占位 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onUpdate` | `(nextTitle) => void` | 更新草稿 |
| `onCommit?` / `onCancel?` | `() => void` | 提交 / 取消 |

Playground：`/title-input`。

#### `typeSelector` → `TypeSelectorContext`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `modelValue` | `EditorFieldType` | 当前类型 |
| `options` | `EditorFieldType[]` | 可选类型 |
| `path` | `string[]` | 路径 |
| `readOnly?` | `boolean` | 只读 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onUpdate` | `(nextType) => void` | 改类型 |

收窄类型时同步传 `:disabled-field-types` / `enableEnumType`。自定义 `typeSelector` 且当前 type 不在启用选项中时，**不展示**展开面板。Playground：`/type-selector`。

#### `requiredToggle` → `RequiredToggleContext`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `required` | `boolean` | 是否必填 |
| `path` | `string[]` | 路径 |
| `readOnly?` | `boolean` | 只读 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onToggle` | `() => void` | 切换必填 |

Playground：`/required-toggle`。

#### `deleteButton` → `DeleteButtonContext`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `path` | `string[]` | 路径 |
| `readOnly?` | `boolean` | 只读 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onDelete` | `() => void` | 删除属性 |

Playground：`/delete-button`。

#### `typePanel` → `TypePanelContext`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `schema` | `JSONSchema` | 当前节点 |
| `path` | `string[]` | 路径 |
| `fieldType` | `EditorFieldType` | 面板对应类型 |
| `readOnly?` | `boolean` | 只读 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onChange` | `(nextSchema) => void` | 提交下一份**标准** JSON Schema（勿写 `ui:*`） |

Vue 侧常用 `@change` emit，等价于 `onChange`。Playground：`/type-panel`、`/object-panel`、`/array-panel`、`/enum-panel`。

```ts
defineRendererEntry({
  name: "compactStringPanel",
  renderer: markRaw(CompactStringPanel),
  tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("string")),
});
```

#### `stringFormat` → `StringFormatContext`

由默认 string `typePanel` 组合派发；整块替换 string `typePanel` 后默认不再出现，除非自定义面板再组合 `StringFormatField`。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `modelValue` | `string` | 当前 format（无则空/`none`） |
| `options` | `{ label, value }[]` | 可选项（受 `:string-formats` 影响） |
| `path` | `string[]` | 路径 |
| `schema` | `JSONSchema` | 当前节点 |
| `readOnly?` | `boolean` | 只读 |
| `uiOptions?` | `Record<string, unknown>` | entry `defaultOptions` |
| `onUpdate` | `(nextFormat) => void` | 写回 `format`；`"none"`/空清除 |

Playground：`/string-formats`。

### 4.3 Vue 路径查询 hooks

在 `JsonSchemaEditor` / `SchemaVisualEditor` 子树内（或自行 `provideSchemaStore` + `providePropertyExpandState`）：

| API | 用途 |
| --- | --- |
| `useSchemaStore()` | 已有：`getAtPath(path)`、响应式 `schema` |
| `useSchemaAtPath(path)` | 响应式读取指定路径的 schema 节点 |
| `usePropertyNode(path)` | schema + `fieldType` + `required` + `name` |
| `usePropertyExpanded(path)` | `{ expanded, setExpanded, toggle }` UI 展开状态 |

Playground：`/property-hooks`。

### 4.4 推荐用法（本仓唯一主路径）

1. **自定义组件自管状态与参数**（选项、字典、开关等放在宿主页面或业务 store）。
2. 用 `defineRendererEntry` + `:renderers` 注册控件；框架 **provide / inject** 下发 Context，并将 entry `defaultOptions` 并入 `uiOptions`。
3. 组件 props 类型与槽对齐：`EditorSlotContextMap[slot]`。路径细分用 tester（如 `pathEndsWith("country")`）。

见 [`architecture.md` §3](./architecture.md)。

## 5. 与参考框架的关系

本仓库是**可视化编写 JSON Schema** 的编辑器，不是通用「按 Schema 渲染业务表单」运行时。设计借鉴如下（版权与说明见根目录 [`NOTICE`](../NOTICE) 与 README [Attribution & License](../README.md#attribution--license)）：

| 项目 | 借鉴点 | 本仓库差异 |
| --- | --- | --- |
| [`lovasoa/jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) | 组合子编辑、相关编辑行为 | Vue / React 绑定 + 产品 Choice / 组合子双模式 |
| [`eclipsesource/jsonforms`](https://github.com/eclipsesource/jsonforms) | **renderer registry：`tester` + `rank`**；框架绑定与外部 renderer set 拆分 | 用于 schema **编辑器**控件（非 Form 运行时）；本仓框架包同样无内置 UI（[ADR-0008](./adr/0008-framework-bindings-no-builtin-ui.md)） |
| [`rjsf-team/react-jsonschema-form`](https://github.com/rjsf-team/react-jsonschema-form) | 早期 UI Schema / widgets 思路 | **已切换**为 JSON Forms 风格 registry；勿按 RJSF widget map 集成 |

缺口跟踪：[`jsonjoy-builder-gap.md`](./jsonjoy-builder-gap.md)。决策背景：[ADR-0001](./adr/0001-jsonforms-style-renderer-registry.md)。

---

## 6. 相关链接

| 文档 | 内容 |
| --- | --- |
| [根 README](../README.md) | 包一览、快速示例、Attribution |
| [`architecture.md`](./architecture.md) | 分层、推荐集成、外观、多框架规划 |
| [`specs/renderer-registry.md`](./specs/renderer-registry.md) | Registry 行为需求 |
| [`apps/docs`](../apps/docs) | 文档站与交互案例入口 |
| [`packages/vue/README.md`](../packages/vue/README.md) | Vue 包短说明 |
| [`packages/react/README.md`](../packages/react/README.md) | React 包短说明 |
| [`NOTICE`](../NOTICE) | 第三方版权与灵感来源 |
