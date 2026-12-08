# 架构指南

本 monorepo 实现一个可扩展、与框架无关的 JSON Schema 编辑器，围绕两大架构支柱：

1. **无头核心 vs. 视图适配器**（借鉴 `gcasotti/jsonschema-builder-vue` 的不可变 store 不变量，并从 Vue/PrimeVue 中抽离）。
2. **数据 Schema 与 UI 定义的严格分离**（借鉴 `react-jsonschema-form` 的 `schema` + `uiSchema` + `Registry` + `Theme` 分层，并扩展为 **组件即函数（Component-as-Function）的 `propsSchema` 闭环**）。

---

## 1. 工作区与包拓扑

```text
jse-monorepo/
├── packages/
│   ├── core/          # @jse/core — 纯 JSON Schema 领域（零 UI/框架依赖）
│   ├── ui-schema/     # @jse/ui-schema — 框架无关的 UI 定义、Registry、propsSchema 与反编译契约
│   ├── vue/           # @jse/vue — Vue 3 视图组件、UiSchemaEditor、--jse-* 样式、Tailwind 预设
│   ├── vue-shadcn/    # @jse/vue-shadcn — shadcn 风格 key/title 主题包
│   ├── vue-nuxtui/    # @jse/vue-nuxtui — Nuxt UI 风格 key/title 主题包
│   ├── react/         # （预留）@jse/react — 未来 React 18/19 适配器
│   ├── solid/         # （预留）@jse/solid — 未来 SolidJS 适配器
│   └── themes/        # （预留）更多第三方 UI 主题包（如 antd、naive）
├── apps/
│   └── playground/    # @jse/playground — 交互演示（自定义控件、Tailwind 主题、propsSchema 闭环、实时表单预览）
└── docs/
    └── architecture.md
```

### 依赖方向（严格无环）

```text
@jse/core  （纯 JSON Schema：类型、操作、store、校验、推断、i18n）
    ▲
    │ （types + validateJson + cn）
@jse/ui-schema  （UiSchema、UiSchemaStore、ComponentDefinition + propsSchema、Registry、ThemePreset、Decompiler）
    ▲
    ├─────────────────┬─────────────────┐
    │                 │                 │
@jse/vue         @jse/react       @jse/solid   （框架绑定、默认原语与回退组件）
    ▲
    │ （可选）
@jse/theme-*     （覆盖 ThemePreset：tokens + Tailwind classes + widgets/templates/fields）
```

---

## 2. 严格分离：数据 Schema vs. UI 定义

本仓库的核心设计规则是：**编辑 JSON Schema** 与 **定义 UI 如何渲染它** 是完全独立的两层：

| 层级 | 包 | 职责 | 产物 |
| --- | --- | --- | --- |
| **数据 Schema 层** | `@jse/core` | 描述数据结构与约束。UI 字段类型包括 `string` / `number` / `integer` / `boolean` / `object` / `array` / `null`，以及双模式 **`enum`（带标签的 Choice oneOf）** 与组合子 **`oneOf` / `anyOf` / `allOf`**。 | 标准 JSON Schema（`JSONSchema`） |
| **UI 定义层** | `@jse/ui-schema` | 描述某路径由哪个 UI 组件渲染、组件选项（`ui:options`）、只读覆盖（`ui:readonly`）与样式（`ui:classNames`）。 | `EditorUiSchema` |
| **视图与主题层** | `@jse/vue`、`@jse/vue-shadcn`、`@jse/vue-nuxtui`（以及未来的 `@jse/react` / `@jse/solid` / 主题包） | 将无头 store 与 registry 绑定到具体 UI 组件和 CSS token。 | 框架组件 + CSS |

- **禁止交叉污染**：`createSchemaStore` 产出的数据 schema 永不包含 `x-ui-*` 或自定义渲染噪声。
- **仅按路径关联**：`EditorUiSchema` 严格通过 schema 路径段引用字段（例如 `["country"]`、`["profile", "role"]`，或 `"*"` 通配符）。
- **独立的 store 与编辑器**：
  - `createSchemaStore(initialSchema)` 管理数据 schema（由 `JsonSchemaEditor` / `SchemaVisualEditor` 编辑）。
  - `createUiSchemaStore(initialUiSchema)` 管理 UI 定义（由 `UiSchemaEditor` 编辑）。

---

## 3. 组件即函数与 `propsSchema` 闭环

无论用 Vue、React 还是 SolidJS 实现，每个 UI 组件都像一个函数：

```text
Component: (InputProps) => UI
```

因为 `InputProps`（在我们这里是经 `ui:options` 传入的配置参数）本身就是结构化的 JSON 值，**每个已注册组件都可以声明自己的 `propsSchema: JSONSchema`**：

```ts
export interface ComponentDefinition<TComponent = unknown> {
  name: string;
  kind: "widget" | "field" | "template";
  slot?: "keyInput" | "titleInput" | "oneOfInput" | "typeSelector" | string;
  title?: string;
  description?: string;
  /** 描述该组件可接受的 `ui:options` 的 JSON Schema。 */
  propsSchema: JSONSchema;
  /** 符合 `propsSchema` 的默认选项值。 */
  defaultOptions?: Record<string, unknown>;
  /** 框架相关的组件引用。 */
  component: TComponent;
}
```

### 闭环如何工作

```text
1. 组件声明 `propsSchema`（标准 JSON Schema）
        │
        ▼
2. `JsonSchemaEditor` 可检视/编辑该 `propsSchema` 本身
        │
        ▼
3. `UiSchemaEditor` 将组件绑定到 `EditorUiSchema` 中的字段路径，
   直接由 `propsSchema` 生成选项配置表单，
   并通过 `@jse/core` 的 `validateJson` 校验 `ui:options`
        │
        ▼
4. 渲染时，`KeyInputField` / `EnumInputField` / `TypeSelectField`
   在当前 `path` 解析 `EditorUiSchema`，在 registry 中查找 widget，
   并把已校验的 `uiOptions` 传入组件。
```

一切使用同一种语言：**JSON Schema 描述业务数据；`UiSchema` 选择组件与选项；`propsSchema`（同样是 JSON Schema）描述并校验每个组件的选项。**

---

## 4. 反编译组件与 UI 定义：Storybook 管线、降级规则与借用评估

用户常已有 Vue/React/Solid 组件，希望自动提取 `propsSchema`（把组件「反编译」为 schema），或把 UI registry 序列化为可编辑的清单（manifest）。

### 4.1 提取策略评估

| 策略 | 工作方式 | 优点 | 缺点 / 风险 | 结论 |
| --- | --- | --- | --- | --- |
| **1. 注册时显式 `propsSchema`（主路径）** | 组件作者在 `defineComponentDefinition(...)` 中提供 `propsSchema: ObjectJSONSchema`（或从 Zod 转换）。 | 100% 框架无关，浏览器运行时零构建插件即可用，支持完整 JSON Schema 约束（`enum`、`minLength`、`pattern`、`minimum`、`required`、defaults）。 | 每个已注册 widget 需手写或生成一次 schema。 | **主事实源（显式始终优先）** |
| **2. 构建时静态 docgen（`vue-component-meta`、`react-docgen-typescript` 等）** | 在 CLI/Vite 构建时运行独立的 MIT 许可 AST / TypeScript Language Service 提取器，产出 `DocgenPropDescriptor[]` → `docgenPropsToJsonSchema()`。 | 保留 TypeScript 接口、跨文件类型、字面量联合/枚举、JSDoc 描述与默认值，无需手写样板。 | 仅 Node/编译器侧（不能在浏览器运行时跑）；非 JSON 类型（回调、插槽、复杂泛型）必须优雅降级。 | **推荐辅助管线（`@jse/vue` 已实现适配器）** |
| **3. 运行时元数据提取（回退）** | 检视运行时组件元数据（如 Vue `comp.props` 构造类型 `String`/`Number`/`Boolean`/`Array`/`Object`、`required`、`default`）。 | 零构建步骤；可在浏览器与 playground 中对现有 Options API / 运行时 props 的 Vue 组件即时工作。 | 纯 TypeScript 的 `defineProps<T>()` 在运行时会丢失联合/枚举/接口细节；现代纯 TS 的 React/Solid 不可用。 | **可选运行时回退（`@jse/vue` 中实现为 `createVueRuntimePropsExtractor`）** |

### 4.2 Storybook 静态分析管线如何工作（已对照源码核实）

检视 `storybookjs/storybook`（v11.x）、`vuejs/language-tools`、`vue-styleguidist`、`reactjs/react-docgen`、`styleguidist/react-docgen-typescript` 以及 `solidjs-community/storybook` 后，可见一致的三阶段管线：

```text
源码 SFC / TSX
  │  1. 构建/服务端 Docgen 插件（如 vue3-vite 的 vue-component-meta 插件）
  │     运行 createVueComponentMetaChecker(tsconfig) -> 注入 Component.__docgenInfo
  ▼
__docgenInfo（PropertyMeta / DocgenInfo）
  │  2. 框架 Renderer 的 extractArgTypes（如 code/renderers/vue3/.../extractArgTypes.ts）
  │     将 PropertyMetaSchema 映射为 SBType（string | number | boolean | enum | array | object | union | other）
  │     并产出 StrictArgTypes（table.type、table.defaultValue、type、options）
  ▼
StrictArgTypes
  │  3. Core Enhancer inferControls（code/core/src/preview-api/modules/store/inferControls.ts）
  │     将 SBType 映射为 Control 控件：
  │       string -> text（或经正则匹配为 color/date）
  │       number -> number | boolean -> boolean
  │       oneOf/literal -> radio（≤ 5 个值）或 select（> 5 个值）
  │       array / object -> 原始 JSON 的 'object' 编辑器
  │       function / symbol -> null（禁用 control）
```

> **2026 年 Storybook 架构转向**：官方 Storybook 10/11 文档将构建侧 `reactDocgen` / `reactDocgenTypescriptOptions` 标为 **已弃用（计划在 Storybook 12 移除）**，改为优先使用 Storybook 服务端 **Component Meta** 提取器（`vue-component-meta`、React Component Meta、Solid Component Meta）。

### 4.3 能否借用 Storybook 的能力？三层评估

以下版本、许可证与导出均已直接对照各包的 `package.json` 与源码核实：

#### 第一层：复用 Storybook 底层提取库作为我们的提取器实现

| 库 | 源仓库与核实版本 | 许可证 | 可独立使用（无 Storybook）？ | 维护状态 | 框架覆盖与限制 |
| --- | --- | --- | --- | --- | --- |
| **`vue-component-meta`** | `vuejs/language-tools`（`packages/component-meta`，`v3.3.14`） | **MIT** | **是**（Node/TS API，经 `@volar/typescript` + `@vue/language-core`） | **活跃（官方 Vue 工具链）** | **Vue 3（最佳选择）**：完整支持 `<script setup lang="ts">`、跨文件导入接口、TS 枚举（v3.3.9+ 产出 `kind: 'literal'` 运行时值）、JSDoc 标签、事件/插槽。启动较重（TS Language Service）。 |
| **`vue-docgen-api`** | `vue-styleguidist/vue-styleguidist`（`v4.79.2`） | **MIT** | **是**（AST，经 `@vue/compiler-sfc` + `@babel/parser` + `recast`） | 活跃（维护节奏） | **Vue 2/3**：比 TS Language Service 更轻更快；适合 Options API 与简单 `<script setup>`，对跨文件复杂 TS 泛型/交叉类型较弱。 |
| **`react-docgen`** | `reactjs/react-docgen`（`v8.0.4`） | **MIT** | **是**（Babel AST，经 `@babel/core` + `@babel/traverse`） | 活跃 | **React**：AST 提取很快；对跨文件 TypeScript 接口与复杂类型别名不完整。 |
| **`react-docgen-typescript`** | `styleguidist/react-docgen-typescript`（`v2.4.0`） | **MIT** | **是**（TypeScript Compiler API，peer `typescript >= 4.3`） | 节奏较慢 / 旧的 devDeps | **React**：跨文件与 TS 联合类型准确，大型代码库较慢；在 Storybook 11+ 内部正被 React Component Meta 取代。 |
| **SolidJS（`storybook-solidjs-vite`）** | `solidjs-community/storybook`（`v10.7.2`） | **MIT** | **不能作为独立 docgen 库** | 活跃（社区） | **SolidJS**：v10 放弃 `react-docgen-typescript`，改用内部 TS Language Service 提取器（「Solid component-meta」）注入 `__docgenInfo`。尚无主导的独立 `solid-docgen-api` npm 包——对 `@jse/solid` 而言，薄封装 TS Compiler API 适配器是最干净的独立路径。 |

- **结论（第一层）**：**强烈推荐（采纳）**。
- **理由**：所有核心提取库均为 MIT，可完全独立于 Storybook 运行，浏览器包零运行时体积。把它们包在 `@jse/ui-schema` 的 `PropsSchemaExtractor` + `docgenPropsToJsonSchema()` 适配器之后，可让 `@jse/vue` 采用 `vue-component-meta`（并辅以 `createVueRuntimePropsExtractor` 作浏览器零构建回退），同时保持 `@jse/ui-schema` 100% 框架无关。
- **风险**：TS Language Service 提取器（`vue-component-meta`、`react-docgen-typescript`）需要 Node + `tsconfig.json`（仅构建/CLI 步骤），在超大仓库上若不按文件缓存，可能拖慢开发启动。

#### 第二层：把 Storybook 本身用作本 monorepo 的组件开发与预览工作台

- **结论（第二层）**：**可选 / 补充（在扩展多框架包时推荐作为仅开发用工作区工具，不作运行时依赖）**。
- **理由**：Storybook 很适合作为 `@jse/vue`（以及未来 `@jse/react` / `@jse/solid`）原语与 widget 的隔离开发/文档沙箱。其 `argTypes` 自动推断 + Controls 面板便于维护者快速可视化检视 props 与状态。
- **Storybook Controls 能否直接校验我们的 `propsSchema`？** **部分可以，但有重要缺口**：
  - Controls 可交互验证基本 prop 类型（`string`、`number`、`boolean`、简单字面量/`oneOf` 联合）。
  - 但 `StrictArgTypes` 是 **Storybook 专用 UI 元数据格式，不是 JSON Schema**：它不强制 JSON Schema 校验关键字（`minLength`、`pattern`、`minimum`、`additionalProperties: false`、嵌套对象 `required`），复杂 `object`/`array` props 在 Controls 中会降级为原始 JSON 文本域。
- **风险**：跨 Vue + React + Solid 维护 Storybook 配置会增加 devDependency 重量与 Vite/Storybook 版本耦合；因此 `vitest` + `apps/playground` 仍是我们校验 `propsSchema` 的权威验证环。

#### 第三层：把 Storybook 运行时或 Controls UI 嵌入产品（作为 UI 定义实时预览器）

- **结论（第三层）**：**强烈不推荐（拒绝）**。
- **源码核实证据（`storybook/package.json` v11.1.0-alpha.0 与 `@storybook/addon-docs/package.json`）**：
  - **公开 API 狭窄 vs. 不稳定内部**：`storybook` 的稳定公开入口仅限 `./preview-api`、`./manager-api`、`./theming`、`./test`、`./actions`、`./backgrounds`、`./viewport`、`./highlight`。几乎所有 docgen、component-meta、controls、docs 管道都在 **`./internal/*`**（`storybook/internal/docs-tools`、`storybook/internal/component-meta`、`storybook/internal/preview-api`、`storybook/internal/types`、`storybook/internal/components`），跨版本明确标为内部且不稳定。
  - **重度 React 与架构耦合**：Storybook 的 Manager、Controls 面板与 `@storybook/addon-docs/blocks` 硬依赖 **React + ReactDOM + Emotion（`@emotion/react`）+ MDX（`@mdx-js/react`）+ Manager/Preview iframe Channel IPC**。把它们嵌进 Vue 或 Solid 产品（或轻量无头 SDK）会拖入完整第二套 UI 框架、数兆字节包体积，以及脆弱的 iframe/channel 管道。
- **明确建议**：直接在我们自己的 **`propsSchema`（JSON Schema）+ 轻量原生表单渲染器 + `@jse/core` 的 `validateJson`** 上构建 UI 定义编辑器与实时预览（已在 `@jse/vue` 的 `UiSchemaEditor` 与 `apps/playground` 的 `LiveFormPreview` 中实现）。这能提供真正的 JSON Schema 校验、零 React 锁定、极小包体积，以及完整的多框架可移植性。

### 4.4 市场格局：组件 Props 提取器与直出 JSON Schema 工具（已对照源码核实）

以下版本、许可证、维护状态与输出格式均已直接对照各项目的 `package.json`、README 与提交历史核实（截至 2026 年 12 月）：

| 框架 / 范围 | 工具 | 核实版本 | 许可证 | 维护活跃度 | 输出格式 | TypeScript 支持 | 转到我们 `propsSchema` 的转换成本 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Vue** | **`vue-component-meta`**（`vuejs/language-tools`） | `3.3.14` | **MIT** | **非常活跃**（官方 Vue 工具链） | 自定义 `ComponentMeta` / `PropertyMeta` 树（`schema.kind`：`enum`（上游）/`literal`/`array`/`object`/`event`） | **完整**（Volar + TS Language Service；`<script setup lang="ts">`、跨文件导入、TS 枚举） | 低–中（需薄映射器 `vueComponentMetaToPropsSchema` -> JSON Schema；已在 `@jse/vue` 实现） |
| **Vue** | **`vue-docgen-api`**（`vue-styleguidist`） | `4.79.2` | **MIT** | 活跃（维护） | 自定义 `ComponentDoc` JSON | 部分（`@vue/compiler-sfc` + `@babel/parser`；跨文件 TS 类型/泛型较弱） | 中（需适配器 + 跨文件类型手工修正） |
| **React** | **`react-docgen`**（`reactjs/react-docgen`） | `8.0.4` | **MIT** | **活跃** | 自定义 `Documentation` JSON | 部分（Babel AST；快，但对跨文件 TS 接口与工具类型不完整） | 中（自定义 AST -> JSON Schema 映射器） |
| **React** | **`react-docgen-typescript`**（`styleguidist`） | `2.4.0` | **MIT** | 节奏较慢（peer `ts >= 4.3`） | 自定义 `ComponentDoc` JSON | **强**（TS Compiler API；解析跨文件接口与联合，较慢） | 中（自定义 `PropItem` -> JSON Schema 映射器；在 Storybook 11+ 构建路径中已弃用） |
| **SolidJS** | **无成熟独立 docgen 包**（`storybook-solidjs-vite` `10.7.2` 内嵌 `solid-component-meta`） | N/A | MIT（Storybook 插件） | 社区（与 Storybook 耦合） | `__docgenInfo`（Storybook 内部） | 仅在 Storybook 插件内完整 | 若试图从 Storybook 提取则高；**改用 `ts-morph` / TS Compiler API + `ts-json-schema-generator`** |
| **框架无关（TS -> JSON Schema）** | **`ts-json-schema-generator`**（`vega/ts-json-schema-generator`） | `2.0.0` | **MIT** | **非常活跃**（Node `>=22`，TS `>=5.9 <7`） | **直接输出标准 JSON Schema Draft-07** | **完整**（TS AST + 编译器；接口、类型别名、泛型、字面量联合、JSDoc `@minimum`/`@pattern`/`@default`） | **极低（近零）** — 直接产出 JSON Schema！只需剥离/跳过非 JSON 的回调/插槽键 |
| **框架无关（TS -> JSON Schema）** | **`typescript-json-schema`**（`YousefED/typescript-json-schema`） | `0.68.0` | **BSD-3-Clause** | **维护模式**（README 推荐 `ts-json-schema-generator`） | **直接输出标准 JSON Schema Draft-07** | 强（TS `~5.9.3`，基于类型层次；复杂类型别名弱于 Vega 生成器） | 极低，但更推荐 `ts-json-schema-generator`（MIT + 积极开发） |
| **框架无关（TS AST）** | **`ts-morph`**（`dsherret/ts-morph`） | `28.0.0` | **MIT** | **非常活跃**（TS `~6.0.2`） | TypeScript AST / Symbol API（不是 schema） | **完整**（封装 TS Compiler API） | 基础工具：在 Solid/React/TS 文件中定位组件 props 类型符号，再交给 `ts-json-schema-generator` |
| **Web Components** | **`@custom-elements-manifest/analyzer`**（`open-wc/custom-elements-manifest`） | `0.11.0` | **MIT** | 活跃（`typescript ~5.4.2`） | `custom-elements.json`（CEM v1.0.0，**不是** JSON Schema） | 适合 Custom Elements / Lit / Stencil；**不适合** Vue SFC、React FC 或 Solid FC | 非 WC 框架成本高（仅在增加 Web Components 支持时有用） |

#### 哪条路径转到我们的 `propsSchema` 转换成本最低？

1. **直出 JSON Schema 路径（`ts-json-schema-generator` v2.0.0，MIT）— 整体转换成本最低**：
   - 只要 widget 把可配置选项定义为 TypeScript 接口/类型（例如 `export interface DictKeyOptions { prefix?: string; catalogGroup: "user" | "commerce" | "geo"; allowCustom?: boolean }`），**`ts-json-schema-generator`** 就会直接产出可用的 **JSON Schema Draft-07**，并包含 JSDoc 约束（`@minLength`、`@pattern`、`@minimum`、`@default`、`@description`）——**无需中间 docgen-to-JSON-Schema 翻译**，且在 React、Solid、Vue 间 **100% 框架无关**！
   - 注意：若指向含框架回调（`onUpdate: () => void`）或 `JSX.Element`/`VNode` 的原始组件 props，这些非 JSON 字段必须排除（例如通过 `@ignore` JSDoc 标签，或薄后过滤 / `Omit<Props, ContextKeys>`）。
2. **按框架推荐的提取器矩阵**：
   - **Vue（`@jse/vue`）**：
     - *主路径*：显式 `propsSchema`（或对导出的 `UiOptions` TS 接口跑 `ts-json-schema-generator`）。
     - *SFC 提取*：**`vue-component-meta`**（`v3.3.14`，MIT），经我们的 `vueComponentMetaToPropsSchema()` 适配器（处理 `.vue` `<script setup lang="ts">` 的 `defineProps<T>()` + `withDefaults()`）。
     - *零构建浏览器回退*：`createVueRuntimePropsExtractor()`（已在 `@jse/vue` 实现）。
   - **React（`@jse/react`）**：
     - *主路径*：对导出的 `Props` / `UiOptions` 接口使用 **`ts-json-schema-generator`**（转换成本最低）。
     - *内联/未导出 FC props 的回退*：**`react-docgen-typescript`**（`v2.4.0`，MIT）或 `ts-morph` + `ts-json-schema-generator`。
   - **SolidJS（`@jse/solid`）** *（目前无成熟独立 docgen 工具）*：
     - *自建轻量提取器*：用 **`ts-morph`（v28.0.0，MIT）**（或原始 TS Compiler API）解析 `Component<P>` / `(props: P) => JSX.Element` 的第一个参数类型，再直接喂给 **`ts-json-schema-generator`** 产出 JSON Schema。
   - **Web Components（可选未来）**：`@custom-elements-manifest/analyzer`（`v0.11.0`，MIT）配合 CEM 属性到 JSON Schema 的适配器。

### 4.5 非 JSON Schema 类型的降级规则（`docgenPropsToJsonSchema`）

静态与运行时组件 props 常包含没有直接 JSON Schema 对应物的 TypeScript/框架构造。`@jse/ui-schema` 的 `docgenPropsToJsonSchema()` 强制确定性降级，并产出结构化的 `PropsSchemaDiagnostic` 条目：

| 源组件 Prop 类型 | 产出的 JSON Schema | 诊断码 | 处理策略 |
| --- | --- | --- | --- |
| `string`、`number`、`integer`、`boolean` | `{ type: "..." }`（+ `default`、`description`） | *（无）* | 直接映射；存在 `defaultValue` 时可选。 |
| 字面量联合 / TS 枚举（如 `"a" \| "b"`） | `{ type: "string", oneOf: [{ const: "a", title: "a" }, { const: "b", title: "b" }] }` | *（无）* | 将字面量保留为带标签的 oneOf 分支（对齐 `vue-component-meta` 的 `kind: "literal"`）。 |
| 类型化数组 / 嵌套接口 | `{ type: "array", items: ... }` / `{ type: "object", properties: ... }` | *（无）* | 递归转换。 |
| 回调 / 函数（`(v: string) => void`） | **省略** | `skipped-function` | 函数是运行时行为，不是可序列化的 `ui:options` JSON（对齐 Storybook `inferControls` 返回 `null`）。 |
| 插槽 / VNode / 可渲染物（`VNode`、`ReactNode`） | **省略** | `skipped-slot` | 结构性渲染 props 由 registry/templates 管理，不是 JSON 选项。 |
| 内部/上下文 props（`modelValue`、`onUpdate`、`$attrs`） | **省略** | `skipped-internal` | 过滤掉，使 `propsSchema` 只暴露作者可配置的 `ui:options`。 |
| 混合联合（如 `string \| number`） | `{ oneOf: [{ type: "string" }, { type: "number" }] }` | `union-degraded` | 对 JSON 兼容分支产出 `oneOf`；丢弃函数分支。 |
| 复杂泛型 / 交叉（`Record<K, Promise<T>>`） | `{ description: "Unmapped type: ..." }`（无约束） | `generic-erased` / `opaque-type` | 安全回退；作者可通过显式 `propsSchema` 细化。 |

**优先级规则（`mergePropsSchemas(extracted, explicit)`）**：手写显式 `propsSchema` **始终按属性覆盖**提取的元数据，使团队既能用 docgen 快速启动，又能完全控制校验规则（`pattern`、`minLength`、`minimum`、`oneOf`）。

### 4.6 `@jse/ui-schema` 中的反编译与适配器接口

1. **`PropsSchemaExtractor<TComponent>`**：框架无关的适配器契约（`extractPropsSchema(component): PropsSchemaExtractionResult | null`），搭配 `docgenPropsToJsonSchema()` 与 `mergePropsSchemas(extracted, explicit)`。
2. **`decompileToManifest()`**：从 `ComponentRegistry` 剥离框架相关组件引用，产出纯 JSON 的 `ComponentManifestItem[]`（`name`、`kind`、`slot`、`title`、`description`、`propsSchema`、`defaultOptions`），可安全序列化或供远程构建器消费。
3. **`decompileUiSchemaToEntries(uiSchema)` / `compileEntriesToUiSchema(entries)`**：嵌套 `EditorUiSchema` 树与扁平路径表行之间的无损往返，便于可视化编辑。

---

## 5. 吸收 `react-jsonschema-form`（RJSF）架构与关键差异

### 我们从 RJSF 采纳了什么

1. **分层 Monorepo 分离**：对齐 RJSF 在 `@rjsf/utils` + `@rjsf/validator-*` + `@rjsf/core` + 主题包（`@rjsf/antd`、`@rjsf/mui`、`@rjsf/shadcn`）上的拆分。
   - `@jse/core` 包含可插拔的 `SchemaValidator` 接口（默认 `createAjvValidator()`），因此可干净地替换为其他校验器（例如 Cloudflare Workers 校验器或纯 Zod）。
2. **统一 Registry（`widgets` / `templates` / `fields`）**：
   - `widgets`：叶子控件（`keyInput`、`titleInput`、`oneOfInput`、`typeSelector`，以及由 `editorUiSchema` 引用的任意命名 widget）。
   - `fields`：类型级编辑器（`string`、`number`、`integer`、`boolean`、`enum` Choice、组合子 `oneOf`/`anyOf`/`allOf`、`object`、`array`）。
   - `templates`：结构布局（`propertyRow`、`fieldList`）。
3. **路径作用域的 `editorUiSchema` 与级联解析**：
   - 支持 `ui:keyWidget`、`ui:titleWidget`、`ui:oneOfWidget`、`ui:typeWidget`、`ui:readonly`、`ui:placeholder`、`ui:classNames`、`ui:options`、`ui:globalOptions`，以及 `"*"` 通配分支。
   - 任意 widget 槽位的解析顺序：
     1. 作用域插槽（`#key-input`、`#title-input`、`#oneof-input`）— Vue 便捷写法
     2. 路径级 `editorUiSchema`（`ui:keyWidget` / `ui:titleWidget` / `ui:oneOfWidget` / `ui:typeWidget`）
     3. 简写 `:components` prop（`{ keyInput, titleInput, oneOfInput, typeSelector }`）
     4. 全局 `:registry`（`widgets`）
     5. 主题预设（`themePreset.registry.widgets`）— 例如 `@jse/vue-shadcn` 的 `shadcnEditorTheme`
     6. 内置回退（`DefaultKeyInput`、`DefaultTitleInput`、`DefaultOneOfInput`、`TypeDropdown`）
4. **可组合主题包（`EditorThemePreset`）**：
   - 将 CSS `--jse-*` token、Tailwind 槽位类（`EditorThemeClasses`）与可选的 `registry` 覆盖打包成一个可移植对象。

### 与 RJSF 的关键差异（以及 Playground 取舍）

| 方面 | `react-jsonschema-form`（RJSF） | 本 Monorepo（`@jse/*`） |
| --- | --- | --- |
| **主要目标** | 由 JSON Schema 渲染数据录入 **表单**，输出 **JSON 数据**。 | 可视化 **编写/编辑 JSON Schema 本身**，输出 **JSON Schema**。 |
| **`uiSchema` 的角色** | 控制终端用户表单中每个 *数据字段* 如何渲染。 | 控制 schema 构建器中每个 *schema 节点编辑控件*（键选择器、标题输入、oneOf 导入器、类型选择器）如何渲染。 |
| **实时表单预览取舍** | 不适用（RJSF *本身就是* 表单渲染器）。 | 在 `apps/playground` 中，我们提供轻量、零依赖的 `LiveFormPreview.vue`，由已编辑的 schema 渲染表单，并用 `@jse/core` 的 `validateJson` 校验结果 JSON。我们有意避免把 `@rjsf/core` + React 运行时拉进 Vue playground 以保持依赖最小；需要完整 Draft-07/2020-12 表单渲染（`oneOf`、`dependencies`、`$ref`）的生产应用，可把 `@jse/*` 产出的 schema 直接与 RJSF 或 JSON Forms 配对。 |

---

## 6. 保留的关键 Vue / Store 不变量

1. **注入组件自动 `markRaw()`**：凡经 `:components`、`:registry`、`:theme-preset` 或内联在 `:editor-ui-schema` 中提供的组件，都会在 `provideEditorComponents()` 内自动包上 `markRaw()`，避免 Vue 响应式代理开销与控制台警告。
2. **原子批量 Choice 更新**：`DefaultOneOfInput` 与自定义 `oneOfInput` widget 都以完整带标签选项数组调用 `onUpdate(newOptions)`，执行 **单次** `store.updateProperty(...)` 提交。这可避免在导入 20–500+ 字典值时触发 store 的防循环限速（`maxCommitsPerBatch = 10`）。
3. **双模式 + Integer**：`EditorFieldType = SchemaType | "enum" | "oneOf" | "anyOf" | "allOf"`。UI `enum` 是产品 Choice（带标签的 `oneOf`）；UI 组合子共用 `CombinatorEditor`。用 `enableEnumType`（默认 `true`）门控 Choice。类型下拉也暴露 `integer`。
4. **属性行 key + title**：内联重命名与 `schema.title` 编辑（jsonschema-builder-vue 风格），均经 `keyInput` / `titleInput` 扩展点路由。
5. **不强制 PrimeVue / Monaco**：`@jse/vue` 自带无依赖可访问原语（`JseButton`、`JseInput`、`JseNumberInput`、`JseSelect`、`JseSwitch`、`JseBadge`、`JseChip`、`JseDialog`），经 `--jse-*` token 样式化，并带内置可编辑 JSON 源码面板。可选 `@jse/vue-shadcn` / `@jse/vue-nuxtui` 用于验证自定义 key/title widget。

jsonjoy-builder 对齐待办（P0 双模式已关闭；`$ref` / Monaco 仍开放）见 [`jsonjoy-builder-gap.md`](./jsonjoy-builder-gap.md)。

---

## 7. 主题系统（`--jse-*` + Tailwind CSS v4）

三级渐进定制：

1. **纯 CSS 变量（`@jse/vue/tokens.css`）**：覆盖 `--jse-bg`、`--jse-fg`、`--jse-border`、`--jse-accent`、`--jse-danger`、`--jse-radius-*`，或切换 `.dark` / `[data-theme="dark"]`。无需 Tailwind。
2. **Tailwind CSS v4 预设（`@jse/vue/tailwind.css`）**：将 `--color-jse-*` 映射进 Tailwind 的 `@theme` 块，使消费者可写 `bg-jse-accent`、`border-jse-border` 等，并传入 `:theme="{ root: 'rounded-2xl shadow-lg', header: 'bg-indigo-50' }"`（经 `tailwind-merge` 安全合并）。
3. **完整 RJSF 风格主题包（`:theme-preset`）**：传入组合了 `tokens`、`classes` 与自定义 `registry` widgets/templates/fields 的 `EditorThemePreset<Component>`（包括 `@jse/vue-shadcn` 的 `shadcnEditorTheme`、`@jse/vue-nuxtui` 的 `nuxtUiEditorTheme`）。

---

## 8. 扩展到 React（`@jse/react`）与 SolidJS（`@jse/solid`）

因为 `@jse/core` 与 `@jse/ui-schema` 均为 100% 框架无关：

### React 适配器（`packages/react`）

- **Store 绑定**：用 React 18+ 的 `useSyncExternalStore(store.subscribe, store.getSnapshot)` 包装 `createSchemaStore` 与 `createUiSchemaStore`。
- **UI Registry 与 `editorUiSchema`**：经 `React.createContext` 提供 `EditorRegistry<React.ComponentType<any>>` 与 `EditorUiSchema<React.ComponentType<any>>`。直接从 `@jse/ui-schema` 调用 `resolveUiSchemaAtPath`、`resolveWidgetRef`、`mergeEditorRegistries`、`validateUiSchemaOptions`。
- **反编译器**：可选实现由 `react-docgen-typescript` 在构建时支撑的 `PropsSchemaExtractor<React.ComponentType>`（仍优先显式 `propsSchema`）。
- **样式**：复用完全相同的 `--jse-*` CSS 变量与 Tailwind 预设。

### SolidJS 适配器（`packages/solid`）

- **Store 绑定**：用 `createSignal` + `store.subscribe(...)` + `onCleanup(unsubscribe)` 包装 `createSchemaStore` 与 `createUiSchemaStore`。
- **UI Registry 与 `editorUiSchema`**：经 `createContext` / `useContext` 提供 `EditorRegistry<Component<any>>` 与 `EditorUiSchema<Component<any>>`，用 `<Dynamic component={resolvedWidget()} {...ctx} />` 渲染解析到的 widget。
- **样式**：复用完全相同的 `--jse-*` CSS 变量与 Tailwind 预设。
