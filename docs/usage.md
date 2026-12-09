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

只需要黑底 JSON 预览（高亮 + 行号）时，可单独使用 `JsonSchemaPreview`：

```vue
<script setup lang="ts">
import { ref } from "vue";
import { JsonSchemaPreview, type JSONSchema } from "@jse/vue";
import "@jse/vue/styles.css";

const schema = ref<JSONSchema>({ type: "object", properties: {} });
</script>

<template>
  <JsonSchemaPreview v-model:schema="schema" class="h-[28rem]" />
  <!-- 只读预览：:read-only="true" -->
</template>
```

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
| `theme` / `themePreset` | — | Tailwind class 覆盖 / 完整主题包 |
| `enableEnumType` | `true` | 是否暴露产品 Choice（UI `enum`） |
| `disabledFieldTypes` | `[]` | 从类型选择器隐藏的类型，如 `['boolean','allOf']` |
| `hidePropertyMeta` | — | 隐藏属性行内置 title/description 元信息控件 |
| `stringFormats` | — | 自定义 string `format` 选项：传 **字符串** 追加一种；传 **数组** 覆盖全部内置。内置列表见 `@jse/core` 的 `BUILTIN_STRING_FORMATS` |

事件：`update:schema`。

```vue
<script setup lang="ts">
import { BUILTIN_STRING_FORMATS } from "@jse/core";
import { JsonSchemaEditor } from "@jse/vue";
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

## 4. 扩展：自定义 renderer / typeSelector / typePanel

### 4.1 心智模型

1. 用 `defineRendererEntry` 声明 `{ name, renderer, tester, defaultOptions? }`。
2. `tester` 对 `EditorRenderContext` 打分；`-1` 不适用；**最高 rank 胜出**；并列时**后注册优先**。
3. **不**暴露路径级 `editorUiSchema` / `ui:*`；覆盖内置 = 注册更高 rank 的同 slot entry（路径细分可用 `pathEndsWith`）。
4. 内置 defaults 通常为 rank `1`；主题包 rank `2`；应用覆盖建议 `≥ 5`。

槽位树（包含关系；mermaid 图见 [ADR-0002 §1](./adr/0002-property-slot-hierarchy-and-type-panels.md#1-属性树--插槽层级)）：

```text
label                 ← 可选父槽：整块接管属性行 chrome
├── keyInput
├── titleInput
├── typeSelector
├── requiredToggle
└── deleteButton
typePanel             ← 按 fieldType 展开的面板（与 label 同级）
└── stringFormat      ← string 面板内 format 控件（首批子槽）
```

| Slot | 自定义什么 |
| --- | --- |
| `label` | 整块替换属性行（key + title + type + 必填 + 删除）。**一旦注册，子槽全部不生效** |
| `keyInput` | 属性 key（仅当未自定义 `label`） |
| `titleInput` | 属性 title（仅当未自定义 `label`） |
| `typeSelector` | 类型选择器（仅当未自定义 `label`） |
| `requiredToggle` | 必填开关（仅当未自定义 `label`） |
| `deleteButton` | 删除按钮（仅当未自定义 `label`） |
| `typePanel` | 按 property type **展开的面板**（任意 type，含 enum/Choice；用 `fieldTypeIs`） |
| `stringFormat` | string 面板内的 **format** 控件（写标准 `format` 关键字；见 `StringFormatContext`） |

```ts
import { defineRendererEntry, isSlot, fieldTypeIs, rankWith, pathEndsWith, and } from "@jse/ui-schema";
// 也可从 @jse/vue 再导出导入
```

挂到指定槽 = `isSlot(...)`（`typePanel` 再叠 `fieldTypeIs`）；**当前不提供** `defineLabelRender` / `defineSlotRenderer` 一类糖衣 helper（见 [ADR-0002 Future Work](./adr/0002-property-slot-hierarchy-and-type-panels.md#future-work)）。对照：

| 目标位置 | 推荐 `tester` |
| --- | --- |
| 整块属性行 | `rankWith(5, isSlot("label"))` |
| key | `rankWith(5, isSlot("keyInput"))` |
| title | `rankWith(5, isSlot("titleInput"))` |
| 类型选择器 | `rankWith(5, isSlot("typeSelector"))` |
| 必填开关 | `rankWith(5, isSlot("requiredToggle"))` |
| 删除按钮 | `rankWith(5, isSlot("deleteButton"))` |
| string 展开面板 | `rankWith(5, isSlot("typePanel"), fieldTypeIs("string"))` |
| Choice / enum 面板 | `rankWith(5, isSlot("typePanel"), fieldTypeIs("enum"))` |
| string 的 format 控件 | `rankWith(5, isSlot("stringFormat"))` |
| 仅某路径的 key | `rankWith(5, isSlot("keyInput"), pathEndsWith("country"))` |

### 4.2 自定义 `keyInput`（宿主自管参数）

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
    defaultOptions: { catalogGroup: "user", allowCustom: true },
  }),
];
```

```vue
<JsonSchemaEditor
  :schema="schema"
  :renderers="customRenderers"
  @update:schema="schema = $event"
/>
```

组件接收 [`KeyInputContext`](../packages/ui-schema/src/types.ts)：`modelValue`、`onUpdate(newKey)`、`uiOptions`（含 entry `defaultOptions`）、可选 `onUpdateMeta`（写 `schema.title` / `description`）等。经 `:renderers` / `:theme-preset` 注入的组件会在 `provideEditorRenderers` 内自动 `markRaw()`；自行组装列表时仍建议 `markRaw`。

label 行内子槽的独立 playground 示例（各一页）：`/key-input`、`/title-input`、`/type-selector`、`/required-toggle`、`/delete-button`。

其余行内子槽同理，只换 `isSlot` 与组件：

```ts
defineRendererEntry({
  name: "catalogTitle",
  renderer: markRaw(CatalogTitleInput),
  tester: rankWith(5, isSlot("titleInput")),
});
defineRendererEntry({
  name: "chipRequired",
  renderer: markRaw(ChipRequiredToggle),
  tester: rankWith(5, isSlot("requiredToggle")),
});
defineRendererEntry({
  name: "textDelete",
  renderer: markRaw(TextDeleteButton),
  tester: rankWith(5, isSlot("deleteButton")),
});
```

上下文类型：[`TitleInputContext`](../packages/ui-schema/src/types.ts) / [`RequiredToggleContext`](../packages/ui-schema/src/types.ts) / [`DeleteButtonContext`](../packages/ui-schema/src/types.ts)。

### 4.3 自定义 `label`（整块属性行）

```ts
defineRendererEntry({
  name: "compactLabel",
  renderer: markRaw(CompactPropertyLabel),
  tester: rankWith(5, isSlot("label")),
});
```

组件实现 [`PropertyLabelContext`](../packages/ui-schema/src/types.ts)：拿到 `name` / `title` / `fieldType` / `typeOptions` / `required` 以及 `onRename` / `onTypeChange` / `onRequiredToggle` / `onDelete` 等。playground：`/property-label`。

无内置 `label` entry——只有宿主覆盖。自定义后 **不会** 再派发 `keyInput` / `titleInput` / `typeSelector` / `requiredToggle` / `deleteButton`。

### 4.4 自定义 `typeSelector`

```ts
import { defineRendererEntry, isSlot, rankWith } from "@jse/ui-schema";
import { markRaw } from "vue";
import PillTypeSelector from "./PillTypeSelector.vue";

const typeRenderers = [
  defineRendererEntry({
    name: "pillType",
    renderer: markRaw(PillTypeSelector),
    tester: rankWith(5, isSlot("typeSelector")),
    defaultOptions: { dense: false },
  }),
];
```

组件实现 [`TypeSelectorContext`](../packages/ui-schema/src/types.ts)：用 `options` 渲染可选 `EditorFieldType`，经 `onUpdate(nextType)` 提交。完整示例见 playground 的 `PillTypeSelector.vue`。注册更高 rank 的 `typeSelector` entry 即可全局覆盖默认下拉。

收窄可选类型时请同步传 `:disabled-field-types`（或 `enableEnumType`）。**当自定义了 `typeSelector`，且当前 property type 不在启用选项中时，展开面板不予展示**（避免空白坏面板）。无匹配 `typePanel` 的未知 type 同样不渲染占位。

### 4.5 自定义 `typePanel`（任意 type 的展开面板）

展开区按 `fieldType` 派发，不限于 oneOf：

```ts
import { defineRendererEntry, fieldTypeIs, isSlot, rankWith } from "@jse/ui-schema";
import { markRaw } from "vue";
import CompactStringPanel from "./CompactStringPanel.vue";

const panelRenderers = [
  defineRendererEntry({
    name: "compactStringPanel",
    renderer: markRaw(CompactStringPanel),
    tester: rankWith(5, isSlot("typePanel"), fieldTypeIs("string")),
    defaultOptions: { showPattern: false },
  }),
];
```

组件契约见 [`TypePanelContext`](../packages/ui-schema/src/types.ts)（Vue 侧常用 `@change` emit，等价于 `onChange`）。playground：string → `/type-panel`；object → `/object-panel`；array → `/array-panel`（`fieldTypeIs("array")`）。

Choice / 字典导入：注册整块 enum `typePanel`（可在面板内组合导出的 `DefaultOneOfInput`），**整表**一次提交选项，避免触发 store 防循环限速。示例见 playground `/enum-panel`。已**移除**嵌套 `oneOfInput` 槽。

只换 string 的 format 控件（不必整块换 `typePanel`）：

```ts
defineRendererEntry({
  name: "pillStringFormat",
  renderer: markRaw(PillStringFormat),
  tester: rankWith(5, isSlot("stringFormat")),
});
```

实现 [`StringFormatContext`](../packages/ui-schema/src/types.ts)：用 `options` 渲染，经 `onUpdate` 写回 `format`（`"none"` 清除）。选项列表仍可用 `:string-formats` 配置。playground：`/string-formats`。

### 4.6 （已移除）路径 `EditorUiSchema`

`JsonSchemaEditor` / `SchemaVisualEditor` **不再**暴露 `:editor-ui-schema`。历史上的 `ui:renderer` / `ui:options` / `ui:readonly` 等路径指令与 `ui:keyWidget` 等命名槽位指令均已删除。路径细分请用 tester（如 `pathEndsWith("country")`）。

### 4.7 推荐用法（本仓唯一主路径）

1. **自定义组件自管状态与参数**（选项、字典、开关等放在宿主页面或业务 store）。
2. 用 `defineRendererEntry` + `:renderers` 注册控件；框架在渲染时通过 **provide / inject**（`provideEditorRenderers` 等）下发上下文，并将 entry `defaultOptions` 并入组件 `uiOptions`。

本仓库**已移除**路径 `editorUiSchema`、`UiSchemaEditor` / entry `propsSchema` / docgen extractors 元编辑管线。Form UI Schema 与表单控件映射若需要，后续另开 apps/ 或独立仓，勿与核心 Schema 编辑混为一谈。见 [`architecture.md` §3](./architecture.md)。

---

## 5. 与参考框架的关系

本仓库是**可视化编写 JSON Schema** 的编辑器，不是通用「按 Schema 渲染业务表单」运行时。设计借鉴如下（版权与说明见根目录 [`NOTICE`](../NOTICE) 与 README [Attribution & License](../README.md#attribution--license)）：

| 项目 | 借鉴点 | 本仓库差异 |
| --- | --- | --- |
| [`gcasotti/jsonschema-builder-vue`](https://github.com/gcasotti/jsonschema-builder-vue) | Vue 侧 schema store 不变量、属性行 key + title UX | 抽成 `@jse/core`；无 PrimeVue 强依赖 |
| [`lovasoa/jsonjoy-builder`](https://github.com/lovasoa/jsonjoy-builder) | 组合子编辑、相关编辑行为 | Vue 适配 + 产品 Choice / 组合子双模式 |
| [`eclipsesource/jsonforms`](https://github.com/eclipsesource/jsonforms) | **renderer registry：`tester` + `rank`** | 用于 schema **编辑器**控件（非 Form 运行时） |
| [`rjsf-team/react-jsonschema-form`](https://github.com/rjsf-team/react-jsonschema-form) | 早期 UI Schema / widgets 思路 | **已切换**为 JSON Forms 风格 registry；勿按 RJSF widget map 集成 |

缺口跟踪：[`jsonjoy-builder-gap.md`](./jsonjoy-builder-gap.md)。决策背景：[ADR-0001](./adr/0001-jsonforms-style-renderer-registry.md)。

---

## 6. 相关链接

| 文档 | 内容 |
| --- | --- |
| [根 README](../README.md) | 包一览、快速示例、Attribution |
| [`architecture.md`](./architecture.md) | 分层、推荐集成、主题、多框架规划 |
| [`specs/renderer-registry.md`](./specs/renderer-registry.md) | Registry 行为需求 |
| [`apps/playground/README.md`](../apps/playground/README.md) | 交互演示入口 |
| [`packages/vue/README.md`](../packages/vue/README.md) | Vue 包短说明 |
| [`NOTICE`](../NOTICE) | 第三方版权与灵感来源 |
