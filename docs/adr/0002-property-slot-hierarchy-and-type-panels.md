# ADR-0002: Property-tree slot hierarchy & per-type expansion panels

## Status

Accepted（修订：typePanel 内可挂按控件细分的子槽，至少 `stringFormat`）

## Context

属性编辑 UI 需要两层可扩展面：

1. **属性行 chrome**（左侧身份区 + 类型/必填/删除等行内控件）
2. **展开区**（当前 property 在 JSON Schema 上的类型约束编辑）

展开区还需要**第三层**：同一 type 面板内按控件细分的替换点（例如 string 面板里的 `format` 选择器），否则宿主只能整块换掉 `typePanel` 才能改一个控件。

同时，自定义展开面板必须继续产出**标准 JSON Schema**（不写 `ui:*`），并与既有「宿主自管状态 + provide/inject 渲染上下文」一致（见 [ADR-0001](./0001-jsonforms-style-renderer-registry.md)）。

行为契约见 [`../specs/renderer-registry.md`](../specs/renderer-registry.md)。

## Decision

### 1. 属性树 + 插槽层级

属性卡片（`SchemaPropertyEditor`）的扩展槽位树为：

```text
label                 ← 可选父槽（无内置 entry）
├── keyInput
├── titleInput
├── typeSelector
├── requiredToggle
└── deleteButton
typePanel             ← 与 label 同级：按 fieldType 展开的面板
└── stringFormat      ← string 面板内控件子槽（首批；其它 type 可按需追加）
```

规则：

- **未**注册自定义 `label` 时：其子槽可各自用更高 rank 覆盖内置实现。
- **已**注册自定义 `label` 时：整块接管属性行 chrome；`LABEL_CHILD_SLOTS` **全部不派发**。
- `typePanel` 独立于 `label`：按 `fieldType` 派发（含未知/不支持 type 时不渲染空白面板，见 Spec）。
- **typePanel 控件子槽**（如 `stringFormat`，见 `STRING_PANEL_CHILD_SLOTS`）由**当前激活的 typePanel** 组合派发（默认 `StringEditor` 内嵌 `StringFormatField`）。宿主只换子槽即可改 format UI；若整块替换 string `typePanel`，默认不再出现这些子槽，除非自定义面板自行再组合对应 Field 助手。

### 2. 内置按 type 的专属面板，且可自定义

默认以 `slot: "typePanel"` + `fieldTypeIs(...)`（或等价 tester）注册各类型面板，例如：

| `fieldType` | 内置面板（示例） | 编辑的典型 JSON Schema 约束 | 面板内子槽（已落地） |
| --- | --- | --- | --- |
| `string` | `StringEditor` | `minLength` / `maxLength` / `pattern` / `format` … | `stringFormat` |
| `number` / `integer` | `NumberEditor` | `minimum` / `maximum` / `multipleOf` … | — |
| `boolean` | `BooleanEditor` | boolean 相关约束 | — |
| `enum`（产品 Choice） | `OneOfEditor` | 带标签 `oneOf`（`const` + `title` …） | — |
| `oneOf` / `anyOf` / `allOf` | `CombinatorEditor` | 真组合子分支 | — |
| `object` / `array` / `ref` | 对应编辑器 | `properties` / `items` / `$ref` … | — |

宿主用更高 rank 的同槽 entry 即可替换**任意** type 的整块面板；或只替换面板内子槽（如 `stringFormat`）。不再提供已删除的嵌套 `oneOfInput` 细槽；Choice 整块定制 = 替换 enum `typePanel`。

### 3. 自定义 `typePanel` / 面板子槽的数据契约

自定义 **typePanel** MUST：

1. 接收当前节点的 **`schema`**（以及 `path` / `fieldType` 等；见 `TypePanelContext`）。
2. 继续编辑该 type 在**标准 JSON Schema**中的约束属性（关键字落在数据 schema 上，**不得**写入 `ui:*`）。
3. 通过约定通道提交下一份 schema（Vue：`change` emit / `onChange`）；批量更新应原子整表提交。

自定义 **面板内子槽**（如 `stringFormat`）MUST：

1. 接收该控件上下文（见 `StringFormatContext`：`modelValue`、`options`、`onUpdate` …）。
2. 通过 `onUpdate` 写回对应标准关键字（`format`；`"none"`/空表示清除），由父面板并入节点 schema 后提交。
3. 额外 UI 状态由宿主自管；框架 provide/inject 渲染上下文，并将 entry `defaultOptions` 并入 `uiOptions`。

选项列表仍可由宿主通过既有 `:string-formats` / `stringFormats` 配置收窄或扩展（与子槽正交：配置改选项，子槽改控件 UI）。

### 4. 与宿主自管 / provide-inject 一致

本决策不引入路径级 UI Schema 或库内 `propsSchema` 元编辑。集成路径仍为：

```text
宿主自管状态与参数
  → defineRendererEntry({ tester, renderer, defaultOptions? })
  → JsonSchemaEditor provideEditorRenderers
  → dispatch(tester + rank) → 自定义组件
```

与 ADR-0001 同一扩展模型；本 ADR 固定**槽位树形状**、**typePanel 对标准 schema 约束的编辑职责**，以及 **typePanel 内控件子槽**的组合方式。

## Options considered

- **A. 仅子槽、无 `label` 父槽** — 无法整块替换属性行。**否决**。
- **B. `label` 只换左侧 key+title** — 与「整块接管则内部子槽全部失效」不符。**否决**。
- **C. 嵌套 `oneOfInput` + `typePanel`** — 与整块 type 面板重叠。**否决**（已删槽）。
- **D. 只有整块 `typePanel`、无面板内控件子槽** — 改 format UI 也必须重写整块 string 面板。**否决**。
- **E. 本决策（`label` 层级 + `typePanel` + 面板内控件子槽如 `stringFormat`）** — **采纳**。

## Consequences

- 文档与 playground 以槽位树为准：`/property-label`、`/type-panel`、`/enum-panel`、`/string-formats`（选项配置 + 可叠加 `stringFormat` renderer）。
- 只换 format 控件：注册 `stringFormat`；只换 Choice 整面板：注册 enum `typePanel`。
- Spec [`renderer-registry.md`](../specs/renderer-registry.md) 承载可测试需求。

## Related

- [ADR-0001: JSON Forms–style renderer registry](./0001-jsonforms-style-renderer-registry.md)
- [Spec: Renderer Registry](../specs/renderer-registry.md)
- [usage.md §4](../usage.md)
