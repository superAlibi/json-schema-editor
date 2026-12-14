# jsonjoy-builder 对标差距清单

对标仓库：[lovasoa/jsonjoy-builder](https://github.com/lovasoa/jsonjoy-builder)（npm `1.0.4`）  
我方仓库：本 monorepo `main`（`@jse-editor/*`）  
产品偏好：产品「枚举」= labeled `oneOf`；UI「oneOf/anyOf/allOf」= jsonjoy 组合子；默认 key/title 可自定义。**无官方 theme pack**（外观交给宿主 UI + renderers；见 [ADR-0007](./adr/0007-no-official-themes-keep-ui-schema.md)）。

> P0 双轨（Choice `enum` vs Combinator `oneOf`/`anyOf`/`allOf`）已落地。交互案例：`pnpm docs` → `0.0.0.0:4320`。

---

## 1. jsonjoy-builder 关键怎么做的

### 1.1 产品形态

| 项 | jsonjoy-builder |
| --- | --- |
| 框架 | **React 19** 单包库（非 monorepo） |
| 主组件 | `SchemaBuilder`（可视化 + Monaco JSON 分栏）、`SchemaFieldsEditor`、`SchemaJsonEditor` |
| 附属能力 | `InferSchemaDialog`、`ValidateJsonDialog`（Ajv + formats） |
| 样式 | Tailwind v4 + CSS 变量（`.jsonjoy` / `dark`）；可选 Monaco 主题跟随 |
| 许可 | MIT |

结构上与我们的 Vue 编辑器高度同构：`SchemaPropertyEditor` / `TypeDropdown` / `TypeEditor` / `*Editor` / i18n / Ajv validation tree —— 我方早期就沿这条线拆过包。

### 1.2 Schema 编辑模型

- Zod 定义的 Draft-07 风格 `JsonSchema`（含 `enum`、`const`、`oneOf`/`anyOf`/`allOf`、`$ref`、`$defs` 等）。
- **字段类型（UI）**：`SchemaEditorType = SchemaType | "anyOf" | "oneOf" | "allOf" | "ref"`。  
  其中 `SchemaType` 含 `string|number|integer|boolean|object|array|null`。
- **类型判定** `getEditorType(schema)`：优先看是否有 `anyOf` → `oneOf` → `allOf` → `$ref`，否则用 `type`（默认 `object`）。
- **没有**「专用 enum 字段类型」；允许值是挂在 string/number/boolean 上的 **`enum` 关键字**。

### 1.3 oneOf / anyOf / allOf（关键）

- 三者共用 **`CombinatorEditor`**（`AnyOfEditor` 只是 `combinator="anyOf"` 的薄包装）。
- 数据形状是**真正的组合子**：`{ oneOf: [ JsonSchema, JsonSchema, ... ] }`。  
  每个分支可以是任意类型（string / object / 再嵌套 combinator / `$ref`…），不是「const + title 选项列表」。
- 默认新建：
  - `oneOf` / `anyOf` → `[{ type: "string" }, { type: "number" }]`
  - `allOf` → `[{ type: "object" }]`
- UI：可折叠分支列表；每支有 description、`TypeDropdown`、递归 `TypeEditor`；可增删分支。
- 根 schema 本身也可以是 combinator / `$ref`（整棵树当一个节点编辑）。

### 1.4 「枚举」在 jsonjoy 里是什么

- **不是**独立类型；是 **string / number / boolean 约束区的 `enum` 数组**。
- Boolean 用 `enum: [true]` / `[false]` 限制允许值。
- 推理对混合数组用 `oneOf`；对同质可选值仍会产出 `enum`（与我们当前 inference 写 labeled oneOf 不同）。

### 1.5 UI 结构与扩展点

- 行级布局：`FieldFrame` / `FieldHeader` / `FieldActions` / `FieldBody` 等 **slots**。
- 叶子控件：`Button` / `Input` / `Switch` / `Label` / `Badge` / `SchemaDialog` —— **design-system 适配器**（实验性 registry）。
- 另有：`$defs` / legacy `definitions` 编辑（`DefinitionsEditor`）、外部 `$ref` 解析（`resolveExternalRef`）、patternProperties、多语言（en/de/es/fr/pl/ru/uk/zh）、Monaco 源码编辑。

---

## 2. 我方当前状态（双轨已落地）

| 项 | `@jse-editor/*` |
| --- | --- |
| 形态 | pnpm monorepo：`core` / `ui-schema` / `vue` / `vue-nuxt`（+ react/solid 占位）/ `apps/docs` |
| 字段类型 | `EditorFieldType = SchemaType \| "enum" \| "oneOf" \| "anyOf" \| "allOf"`（仍缺 `ref`） |
| 产品枚举（UI `enum`） | labeled Choice：`{ type?, oneOf: [{ const, title?, description? }] }`；`OneOfEditor` |
| 组合子（UI `oneOf`/`anyOf`/`allOf`） | jsonjoy 风格：`CombinatorEditor` + 默认 `string|number` / `object` 分支 |
| 判定 | `deriveEditorFieldType`：const-only oneOf / legacy `enum` → `"enum"`；否则有 `oneOf`/`anyOf`/`allOf` → 对应组合子 |
| 门控 | `enableEnumType`（默认 true）隐藏产品枚举，不影响组合子 |
| 扩展点 | `label` → `keyInput` / `titleInput` / `typeSelector` / `requiredToggle` / `deleteButton`；`typePanel`（插槽 + rank；宿主自管参数） |
| Vue renderer set | `@jse-editor/vue-nuxt`（Nuxt UI；框架包 `@jse-editor/vue` 无内置 UI） |
| 源码编辑 | CodeMirror 6 JSON 面板（黑底 / 高亮 / 行号），**无 Monaco** |
| `$defs` / `$ref` | 类型层有字段，**无 Definitions 编辑 UI / RefEditor** |

---

## 3. 差距总表

| # | 主题 | jsonjoy-builder | 我方现状 | 差距性质 |
| --- | --- | --- | --- | --- |
| A | **oneOf 语义** | 任意分支 schema 的组合子 | **已双轨**：UI `enum`=Choice；UI `oneOf`=组合子 | **P0 已关闭** |
| B | **anyOf / allOf** | 一等公民 + 共用 CombinatorEditor | **已有** UI + `EditorFieldType` + CombinatorEditor | **P0 已关闭** |
| C | **`$ref` / `$defs`** | `RefEditor` + `DefinitionsEditor` + 外部 resolver | 无编辑体验 | 大缺口 |
| D | **enum 关键字** | string/number/boolean 约束主路径仍用 `enum` | 编辑主路径不写 `enum`（读兼容） | 有意偏离偏好；对标不完全一致 |
| E | **integer** | TypeDropdown 有 integer | 有 | 已对齐 |
| F | **类型切换** | 切到 combinator 时清掉其它 combinator/`type`，写入默认分支数组 | **已对齐** `convertFieldType` / `DEFAULT_COMBINATOR_SCHEMAS` | **P0 已关闭** |
| G | **根节点为 combinator** | 支持 | 假定根多为 object + properties | 缺口 |
| H | **JSON 源编辑** | Monaco | CodeMirror 6（黑底/高亮/行号） | 体验已补齐；编辑器选型不同 |
| I | **主题 / 扩展** | CSS vars + component/slot registry | `--jse-*` + renderer registry (tester+rank) / 路径 UiSchema | **我方扩展模型更强**；jsonjoy 在布局 slot 上更细 |
| J | **推理** | 混合类型 → oneOf；同质 → enum | 同质可选值 → labeled oneOf | 偏好一致于我方；对标不同 |
| K | **框架** | React | Vue 优先 monorepo | 不移植组件源码，移植**模型与交互** |
| L | **patternProperties** | 有编辑路径 | 弱/无 | 次优先 |

---

## 4. 关键结论：oneOf 要对齐什么

jsonjoy **更好**的地方，主要是：

1. **完整组合子编辑**（oneOf/anyOf/allOf）与递归分支体验；
2. **`$ref` / `$defs`** 与外部引用；
3. Monaco 源码侧与整体「打开就能编完整 Draft-07 树」的完成度。

它**并没有**把「枚举」做成 labeled oneOf；枚举仍是 `enum`。

因此对齐策略建议是 **双层**，而不是把我方 labeled oneOf 整段删掉换成 jsonjoy 的写法：

| 层 | 含义 | 建议 |
| --- | --- | --- |
| **Combinator oneOf**（对标） | `oneOf: [任意 JsonSchema…]` | 新增与 anyOf/allOf 共用的 `CombinatorEditor` |
| **Choice / 产品枚举**（偏好） | `oneOf: [{const,title,description}…]` | 保留为专用模式或「简化视图」；命名上可叫 **Choice**，避免与组合子抢同一个「oneOf」心智 |

检测启发式（可落地）：

- 若 `oneOf` 每个分支都是 **仅含 `const`（+ 可选 title/description）** → 产品 Choice 编辑器（当前 `OneOfEditor`）；
- 否则 → Combinator 编辑器（对标 jsonjoy）。

---

## 5. 可落地改造清单（先组合类型与核心编辑体验）

按优先级；**大改等你看完本差距再动手**。标了「可移植」的是结构/命名可直接借鉴，不是拷 React 代码。

### P0 — 组合类型对齐（核心）✅ 已完成（2026-12-07）

1. **扩展 `EditorFieldType`** — UI `enum` = Choice；`oneOf`/`anyOf`/`allOf` = 组合子（`ref` 仍待做）。
2. **新增 `CombinatorEditor`** — 三用；默认分支与 jsonjoy 一致。
3. **`deriveEditorFieldType` / `convertFieldType` / `createFieldSchema`** — const-only → enum；否则 → 组合子。
4. **TypeDropdown / SchemaTypeSelector** — enum + oneOf/anyOf/allOf；`enableEnumType` 门控。
5. **Playground** — `paymentMethod` 真组合子 + country/role labeled Choice 并列。

### P0.5 — 字段行可定制输入 ✅ 已完成（2026-12-07）

- 属性行对齐 jsonschema-builder-vue：内联 **key** + **schema.title**。
- `titleInput` 扩展点（renderer registry / slot + rank）+ `DefaultTitleInput`。
- Vue 默认可编辑 UI：`@jse-editor/vue-nuxt`；React：`@jse-editor/react-shadcn`（框架包无内置 UI）。

### P1 — 核心编辑体验

6. **`$defs` + `$ref`（可移植模块边界）**  
   - `DefinitionsEditor`、`RefEditor`、`collectRefTargets` / `updateDefinition` 一类 API 形状可对齐。

7. **根节点为 combinator / ref 时的编辑壳**  
   - 对齐 `SchemaFieldsEditor` 对根 `anyOf|oneOf|allOf|ref` 整树编辑的分支。

8. **类型切换时的 schema 清洗**  
   - 对齐：进入 combinator 时去掉 `type` 与其它 combinator 键，只保留 description 等元数据。

9. **String/Number「允许值」**  
   - 决策点（需你拍板）：  
     - **A**：继续只用 Choice（偏好）；  
     - **B**：像 jsonjoy 一样在 string/number 上挂 `enum`（对标，但违背「枚举=oneOf」偏好）；  
     - **C**：string/number 约束区也写 labeled oneOf，但检测时仍归 Choice 而非 Combinator。  
   - 推荐 **C** 或保持现状 + 明确引导用户用 Choice 类型。

### P2 — 体验与工程（非阻塞组合类型）

10. Monaco / 更好的 JSON 源编辑（可选，体量大）。  
11. patternProperties UI。  
12. 外部 `$ref` resolver。  
13. 布局 slot（FieldFrame…）—— 仅当要做 design-system 白标时再挖。  
14. **已裁剪**：库内 `propsSchema` / `UiSchemaEditor` 元编辑，以及路径级 `editorUiSchema` / `ui:*`，均已移出本仓（本仓只做 JSON Schema 编辑与生成；Form UI 另轨）。保留 renderer registry（插槽 + tester + rank）与自定义插槽；推荐第三方：自定义组件自管参数 + 框架 provide/inject 上下文，见 [`usage.md` §4.4](./usage.md) / [`architecture.md` §3](./architecture.md)。

### 明确不建议

- 整包替换为 jsonjoy-builder（React、无 Vue monorepo）。  
- 把产品 Choice 全部改回裸 `enum`（违反 `preferences.md`）。  
- 在未区分 Choice vs Combinator 前，把当前 `OneOfEditor` 硬改成任意分支编辑器（会毁掉字典导入 / label 体验）。

---

## 6. 可直接移植的结构 / 命名速查

| jsonjoy 符号 | 建议落点（我方） | 说明 |
| --- | --- | --- |
| `SchemaEditorType` | `@jse-editor/core` `EditorFieldType` 扩展 | 含 anyOf/allOf/ref；另留 Choice |
| `getEditorType` | 替代/增强 `deriveEditorFieldType` | 组合子优先于 `type` |
| `CombinatorEditor` + `Combinator` | `@jse-editor/vue` `types/CombinatorEditor.vue` | anyOf/oneOf/allOf 共用 |
| `DEFAULT_SCHEMAS` | `convertFieldType` / `createFieldSchema` | 默认分支形状 |
| `DefinitionsEditor` / refUtils | 新模块 `@jse-editor/core` + vue 编辑器 | `$defs` CRUD |
| i18n：`oneOfAddOption` 等 | `@jse-editor/core` i18n | 键名可直接抄语义 |
| Registry slots `FieldFrame`… | 可选，后期 | 与现有 renderer registry 不同轴，可并存 |
| `enum` 约束编辑 | **不直接移植** | 与偏好冲突；用 Choice 替代 |

---

## 7. 建议的下一步

P0 / P0.5 已完成。后续优先：

1. `$defs` / `$ref` 编辑体验（P1）。  
2. 根节点为 combinator 时的编辑壳。  
3. 可选 Monaco 源编辑（P2）。
4. JSON Schema `default` 默认值的可视化编辑（未来计划，现阶段不做；见 §8）。  

命名现状（已落地）：UI 产品枚举叫 `enum`（存储 labeled oneOf）；组合子 UI 类型仍叫 `oneOf`/`anyOf`/`allOf`。

---

## 8. 未来计划：JSON Schema `default` 默认值编辑

**现阶段不做。** 本节只记录后续工作，不是当前实现要求，也不改变现有编辑器行为。

可视化编辑目前不能编辑 JSON Schema 的 `default`。Vue 与 React 的属性行、新增字段表单和各 type 面板都没有默认值的展示、写入或清除。类型层允许 `default`；已有值在部分编辑中会随节点保留，并出现在 JSON 源码面板。用户现在只能在 JSON 源码里手写、改写或删除 `default`，源码写入也不按 type 或 `format` 校验默认值。

后续可视化编辑需要按 type 编辑和校验默认值：按字段 type（`string` / `number` / `integer` / `boolean` / `object` / `array` / `null`，以及可带 `default` 的 enum / Choice、组合子、`$ref` 等节点）提供对应输入，并校验写入值是否符合该 type。

设计时要考虑 `format`，以及特殊 format 对默认值输入和校验的影响。至少覆盖 `date`、`date-time`、`time`、`email`、`uri`、`uuid`，并兼顾编辑器已提供的 `hostname`、`ipv4`、`ipv6`，以及宿主经 `stringFormats` 追加或替换的自定义 format。更改 `format` 后，已有 `default` 是否仍符合新 format，也需要纳入设计。

类型切换、boolean 允许值变更、enum 选项变更目前会丢掉已有 `default`。类型切换包括字段类型、根类型，以及数组 `items` 改类型。后续设计需要保留已有 `default`，或对丢弃、改写、提示给出明确规则，避免静默丢失。

实现前再定控件位置、清除交互和校验失败时的表现。在此之前不实现该能力。

---

## 9. 参考路径

- 对标：`lovasoa/jsonjoy-builder`（`getEditorType`、`CombinatorEditor`、`DefinitionsEditor`）  
- 我方：`packages/core/src/schema/oneOf.ts`、`packages/vue-nuxt/.../OneOfEditor.vue`、`.../CombinatorEditor.vue`、`packages/react-shadcn/`
- 架构总览：[`architecture.md`](./architecture.md)
