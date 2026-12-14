# 架构指南

本 monorepo 实现一个可扩展、与框架无关的 **JSON Schema 编辑器与生成器**，围绕两大架构支柱：

1. **无头核心 vs. 视图适配器**（不可变 schema store 与框架绑定分离；绑定层不嵌入 UI 组件库）。
2. **数据 Schema 与编辑器扩展点分离**（`schema` + JSON Forms 风格 renderer registry）。自定义控件参数与状态由**宿主自管**；外观来自**外部主题库 / 宿主 `renderers`**；框架包只接线 store 与 provide/inject 渲染上下文。不暴露路径级 `editorUiSchema` / `ui:*`。无官方 theme pack（[ADR-0007](./adr/0007-no-official-themes-keep-ui-schema.md)）；框架包无内置 UI 绑定（[ADR-0008](./adr/0008-framework-bindings-no-builtin-ui.md)）。

> **产品范围：** 本仓库不做 Form UI Schema / 业务表单控件映射产品，也不提供用编辑器回写 `propsSchema` 的元编辑闭环。那类能力若需要，后续另开 apps/ 或独立仓。


---

## 1. 工作区与包拓扑

```text
jse-monorepo/
├── packages/
│   ├── core/          # @jse-editor/core — 纯 JSON Schema 领域（零 UI/框架依赖）
│   ├── ui-schema/     # @jse-editor/ui-schema — renderer registry、slot context 契约（保留；非主题）
│   ├── vue/           # @jse-editor/vue — Vue 3 框架绑定 + 布局壳 / 插槽派发（无具体控件）
│   ├── vue-nuxt/      # @jse-editor/vue-nuxt — Nuxt UI renderer set + JsonSchemaEditor 包装
│   ├── react/         # @jse-editor/react — React 框架绑定 + 布局壳 / 插槽派发（无具体控件）
│   ├── react-shadcn/  # @jse-editor/react-shadcn — shadcn/ui renderer set + JsonSchemaEditor 包装
│   └── solid/         # （预留）@jse-editor/solid — 未来 SolidJS 适配器
├── apps/
│   └── docs/              # @jse-editor/docs — Astro Starlight；Vue/React 交互案例以 islands 维护于此
└── docs/
    └── architecture.md
```

> **包拆分：** `@jse-editor/vue` / `@jse-editor/react` = 框架；`@jse-editor/vue-nuxt` / `@jse-editor/react-shadcn` = 各框架默认 renderer set。历史上的 `@jse-editor/vue-shadcn` / `@jse-editor/vue-nuxtui` / `packages/themes` 已删除（[ADR-0007](./adr/0007-no-official-themes-keep-ui-schema.md)、[ADR-0008](./adr/0008-framework-bindings-no-builtin-ui.md)）。

> **框架范围：** 一等绑定 = Vue + React。**不规划 Astro**（非动态 UI 框架定位）。Solid 等后续可选。见 [ADR-0003](./adr/0003-framework-bindings-scope.md)。

> **产物形态：** 可发布包为 **bundless ESM-only**（按文件 emit，不打单入口大 bundle；无 CJS/UMD）。见 [ADR-0005](./adr/0005-bundless-esm-packages.md)。

### 依赖方向（严格无环）

```text
@jse-editor/core  （纯 JSON Schema：类型、操作、store、校验、推断、i18n）
    ▲
    │ （types + validateJson + cn）
@jse-editor/ui-schema  （renderer registry + testers、slot context 契约）
    ▲
    ├─────────────────┬─────────────────┐
    │                 │                 │
@jse-editor/vue         @jse-editor/react       @jse-editor/solid   （框架绑定；无内置 UI）
    │                 │
@jse-editor/vue-nuxt   @jse-editor/react-shadcn
（Nuxt UI）      （shadcn/ui）
```

默认可编辑 UI：Vue → `@jse-editor/vue-nuxt`，React → `@jse-editor/react-shadcn`；宿主仍可用更高 rank `renderers` 覆盖（ADR-0007 / ADR-0008）。

---

## 2. 严格分离：数据 Schema vs. 编辑器扩展

本仓库的核心设计规则是：**编辑 JSON Schema** 与 **编辑器控件如何匹配** 是独立的两层（注意：这不是「业务 Form UI Schema」产品）：

| 层级 | 包 | 职责 | 产物 |
| --- | --- | --- | --- |
| **数据 Schema 层** | `@jse-editor/core` | 描述数据结构与约束。UI 字段类型包括 `string` / `number` / `integer` / `boolean` / `object` / `array` / `null`，以及双模式 **`enum`（带标签的 Choice oneOf）** 与组合子 **`oneOf` / `anyOf` / `allOf`**。 | 标准 JSON Schema（`JSONSchema`） |
| **编辑器扩展层** | `@jse-editor/ui-schema` | renderer registry（tester + rank）、slot context 类型（插槽契约；非主题）。 | `EditorRendererEntry` 等 |
| **视图层** | `@jse-editor/vue`、`@jse-editor/react`（及未来 solid） | 绑定无头 store 与 registry；布局壳与插槽派发（**无**具体控件 kit）。 | 框架绑定 + 壳 |
| **Vue renderer set** | `@jse-editor/vue-nuxt` | Nuxt UI 风格默认可编辑控件 + `JsonSchemaEditor` 包装；宿主可用更高 rank `renderers` 覆盖。 | Vue 组件 + CSS |
| **React renderer set** | `@jse-editor/react-shadcn` | shadcn/ui 风格默认可编辑控件 + `JsonSchemaEditor` 包装。 | React 组件 + CSS |

- **禁止交叉污染**：`createSchemaStore` 产出的数据 schema 永不包含 `x-ui-*` 或自定义渲染噪声。
- **无路径 EditorUiSchema**：`JsonSchemaEditor` **不**暴露 `editorUiSchema` / `ui:*`；匹配靠 slot tester + rank（可选 `pathEndsWith` 等）。
- **Store**：`createSchemaStore(initialSchema)` 管理数据 schema（由 `JsonSchemaEditor` / `SchemaVisualEditor` 编辑）；根类型用 `setRootType` / `rootType` prop（ADR-0006，逻辑在 `@jse-editor/core`）。

---

## 3. 推荐集成：宿主自管 + provide/inject

```text
宿主页面 / 业务 store
  ├─ 自管自定义控件参数与状态
  └─ defineRendererEntry({ name, renderer, tester, defaultOptions? })
        │
        ▼
JsonSchemaEditor
  └─ provideEditorRenderers → dispatch（tester + rank）
        │
        ▼
自定义组件只消费注入的 EditorRenderContext（modelValue、onUpdate、uiOptions…）
```

| | 本仓库（推荐 / 唯一主路径） | 后续另轨（不在本仓） |
| --- | --- | --- |
| **参数与状态** | 自定义组件 / 宿主**自管** | Form UI Schema / 表单控件映射产品 |
| **框架职责** | 渲染时 **provide / inject** 下发上下文 | — |
| **docs demos** | `/demos/schema`、`/demos/expand-symbol`、`/demos/key-input`、`/demos/title-input`、`/demos/type-selector`、`/demos/required-toggle`、`/demos/delete-button`、`/demos/property-label`、`/demos/enum-panel`、`/demos/type-panel`、`/demos/object-panel`、`/demos/array-panel`、`/demos/string-formats`、`/demos/property-hooks`、`/demos/preview`；React：`/demos-react/*` | — |

见 [`usage.md` §4.4](./usage.md)。槽位 Context 参数表见 [`usage.md` §4.2](./usage.md)；决策见 [ADR-0002](./adr/0002-property-slot-hierarchy-and-type-panels.md)。

---

## 4. UI 扩展：JSON Forms 风格 renderer registry

自定义控件注册为 **JSON Forms 风格的 `{ renderer, tester }[]`**（见 [ADR-0001](./adr/0001-jsonforms-style-renderer-registry.md)、[ADR-0002](./adr/0002-property-slot-hierarchy-and-type-panels.md) 与 [Spec](./specs/renderer-registry.md)）。

1. **分层 Monorepo**：`@jse-editor/core`（数据）→ `@jse-editor/ui-schema`（registry + dispatch）→ `@jse-editor/vue` / `@jse-editor/react`。
2. **Renderer entries**：`defineRendererEntry({ name, renderer, tester, defaultOptions? })`；`rankWith` / `isSlot` / `fieldTypeIs` / `pathEndsWith` 等组合子。
3. **Dispatch**：最高 rank 胜出，并列后注册优先。覆盖内置 = 注册更高 rank 的同 slot entry。
4. **外观**：外部主题库与 / 或宿主传入 `renderers`（可用自组 preset 打包 tokens/classes/renderers）；**无**官方 theme pack；框架绑定包**不**内置 UI 绑定。见 [ADR-0007](./adr/0007-no-official-themes-keep-ui-schema.md)、[ADR-0008](./adr/0008-framework-bindings-no-builtin-ui.md)。
5. **宿主自管参数**：选项经 entry `defaultOptions` / 组件 props 由宿主写入。

| 方面 | JSON Forms | 本 Monorepo（`@jse-editor/*`） |
| --- | --- | --- |
| **主要目标** | 由 JSON Schema + UI Schema 渲染 **数据表单**。 | 可视化 **编写/编辑 JSON Schema 本身**。 |
| **包拆分** | 框架绑定（`@jsonforms/react` 等）**无**控件外观；UI 在独立 renderer set。 | 同构：`@jse-editor/vue` / `@jse-editor/react` 无内置 UI；外观在外部主题库 / 宿主 `renderers`（ADR-0008）。 |
| **注册** | `{ renderer, tester }[]` | 同左（编辑器控件扩展）。 |
| **强制选用** | UI Schema `options` / 更高 rank | 更高 rank（或 `pathEndsWith` 等路径 tester）。 |

---

## 4.1 i18n（外部控制，非完整框架）

文案目录与解析在 `@jse-editor/core`：`resolveMessages` / `registerLocale` / 可选 `createTranslator`；缺省 `en`，内置 `zh`。宿主可传 `locale` + 部分 `messages`，或先 `registerLocale` 再只切 locale。Vue / React 经根 props 或 `provideTranslation` / `TranslationProvider` 注入。见 [ADR-0004](./adr/0004-i18n-external-control.md)、[Spec: i18n](./specs/i18n.md)。

---

## 5. 保留的关键 Vue / Store 不变量

1. **注入组件自动 `markRaw()`**：经 `:renderers`（及宿主自组 preset）提供的组件在 `provideEditorRenderers()` 内自动 `markRaw()`，避免 Vue 响应式代理开销与控制台警告。
2. **原子批量 Choice 更新**：默认 enum 面板内的 `DefaultOneOfInput`，以及宿主自定义的 enum `typePanel`，都应一次性提交完整带标签选项数组（单次 `store.updateProperty` / `@change`）。这可避免在导入 20–500+ 字典值时触发 store 的防循环限速（`maxCommitsPerBatch = 10`）。
3. **双模式 + Integer + `$ref`**：`EditorFieldType` 含 `enum` / 组合子 / `ref` 等。UI `enum` 是产品 Choice（带标签的 `oneOf`）；组合子共用 `CombinatorEditor`。用 `enableEnumType` 门控 Choice；`:disabled-field-types` 可 opt-out 任意类型。
4. **属性行 key + title**：内联重命名与 `schema.title` 编辑，经 `isSlot("keyInput")` / `isSlot("titleInput")` tester 路由到对应 renderer。
5. **不强制第三方 UI kit / Monaco**：框架绑定包不绑定某一组件库（ADR-0008）；右侧 JSON 源码面板用 **CodeMirror 6**。外观 = 外部主题库 / 宿主更高 rank 的 `renderers`（ADR-0007），不是官方主题包。

jsonjoy-builder 对齐待办（P0 双模式已关闭；`$ref` / Monaco 仍开放）见 [`jsonjoy-builder-gap.md`](./jsonjoy-builder-gap.md)。

---

## 6. 壳样式钩子（非官方主题产品）

**产品不维护官方 theme pack**（ADR-0007）；框架包无内置 UI 绑定（ADR-0008）。下列仅为可选壳 chrome 钩子；控件外观请用外部主题库 / 宿主 `renderers`。

1. **纯 CSS 变量（`@jse-editor/vue-nuxt/tokens.css` 等）**：覆盖 `--jse-bg`、`--jse-fg`、`--jse-border`、`--jse-accent`、`--jse-danger`、`--jse-radius-*`，或切换 `.dark` / `[data-theme="dark"]`。
2. **Tailwind CSS v4 预设（`@jse-editor/vue-nuxt/tailwind.css` 等）**：映射 `--color-jse-*`；可传 `:theme="{ root: '…', header: '…' }"`（经 `tailwind-merge`）。
3. **宿主自组 preset（可选）**：若 API 仍接受 `themePreset`，仅表示宿主自带的 tokens/classes/renderers 打包，**不是**官方皮肤目录。

---

## 7. 框架绑定：React（进行中）、Solid（预留）、Astro（不做）

因为 `@jse-editor/core` 与 `@jse-editor/ui-schema` 均为 100% 框架无关。决策见 [ADR-0003](./adr/0003-framework-bindings-scope.md)。

### React 适配器（`packages/react` → `@jse-editor/react`）— **进行中**

- **Store 绑定**：用 React 18+ 的 `useSyncExternalStore(store.subscribe, store.getSnapshot)` 包装 `createSchemaStore`。
- **Renderer registry**：经 `React.createContext` 提供 `EditorRendererEntry[]`（替代 Vue provide/inject）。直接从 `@jse-editor/ui-schema` 调用 `dispatchRenderer`、`mergeRendererEntries`。
- **槽位**：与 Vue 同一套（`label` → `expandSymbol` / `keyInput` / …；`typePanel` → `stringFormat` 等）。
- **入口**：`JsonSchemaEditor`（`schema` + `onSchemaChange`）、`createDefaultEditorRenderers`、`useSchemaAtPath` / `usePropertyNode` / `usePropertyExpanded`。
- **样式**：各 renderer set 自带 tokens（`@jse-editor/vue-nuxt/styles.css`、`@jse-editor/react-shadcn/styles.css`）。
- **演示**：交互案例只维护在 `apps/docs`（`/demos-react/*`；完整插槽演示见 `/demos/*`）。

### SolidJS 适配器（`packages/solid`）— **预留**

- **Store 绑定**：用 `createSignal` + `store.subscribe(...)` + `onCleanup(unsubscribe)` 包装 `createSchemaStore`。
- **Renderer registry**：经 `createContext` / `useContext` 提供 `renderers`，用 `<Dynamic component={dispatched()} {...ctx} />` 渲染。
- **样式**：复用完全相同的 `--jse-*` CSS 变量与 Tailwind 预设。

### Astro — **明确排除**

不实现、不规划 Astro 一等绑定。Astro 非持续交互的动态 UI 框架；Schema 编辑器的 registry 派发与展开态不作为 Astro 岛屿产品目标。
