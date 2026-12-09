# ADR-0002: Property-tree slot hierarchy & per-type expansion panels

## Status

Accepted

## Context

属性编辑 UI 需要两层可扩展面：

1. **属性行 chrome**（左侧身份区 + 类型/必填/删除等行内控件）
2. **展开区**（当前 property 在 JSON Schema 上的类型约束编辑）

此前曾出现两种收窄风险：

- 把展开区定制收窄成仅 `oneOfInput` 一类嵌套细槽
- 属性行只有零散子槽，缺少「整块替换身份/行 chrome」的父级入口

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
```

规则：

- **未**注册自定义 `label` 时：子槽可各自用更高 rank 覆盖内置实现。
- **已**注册自定义 `label` 时：整块接管属性行 chrome；`LABEL_CHILD_SLOTS`（上列五个子槽）**全部不派发**。
- `typePanel` 独立于 `label`：无论是否自定义行 chrome，展开区仍按 `fieldType` 派发（含未知/不支持 type 时不渲染空白面板的规则，见 Spec）。

### 2. 内置按 type 的专属面板，且可自定义

默认以 `slot: "typePanel"` + `fieldTypeIs(...)`（或等价 tester）注册各类型面板，例如：

| `fieldType` | 内置面板（示例） | 编辑的典型 JSON Schema 约束 |
| --- | --- | --- |
| `string` | `StringEditor` | `minLength` / `maxLength` / `pattern` / `format` … |
| `number` / `integer` | `NumberEditor` | `minimum` / `maximum` / `multipleOf` … |
| `boolean` | `BooleanEditor` | boolean 相关约束 |
| `enum`（产品 Choice） | `OneOfEditor` | 带标签 `oneOf`（`const` + `title` …） |
| `oneOf` / `anyOf` / `allOf` | `CombinatorEditor` | 真组合子分支 |
| `object` / `array` / `ref` | 对应编辑器 | `properties` / `items` / `$ref` … |

宿主用更高 rank 的同槽 entry 即可替换**任意** type 的面板（不再提供嵌套 `oneOfInput` 细槽；Choice 定制 = 替换 enum `typePanel`）。

### 3. 自定义 `typePanel` 的数据契约

自定义面板 **MUST**：

1. 接收当前节点的 **`schema`**（以及 `path` / `fieldType` 等派发上下文；见 `TypePanelContext`）。
2. 继续编辑该 type 在**标准 JSON Schema**中的约束属性（关键字落在数据 schema 上，**不得**写入 `ui:*` / 路径 EditorUiSchema）。
3. 通过约定的更新通道提交下一份 schema（Vue：`change` emit / 上下文 `onChange`），由 store `updateProperty` 等路径写回；批量 Choice 选项等应**原子整表**提交。

自定义面板 **MAY** 在组件内自管 UI 状态（草稿、字典预设、开关）；框架只 provide/inject 渲染上下文与 entry `defaultOptions`→`uiOptions`。

### 4. 与宿主自管 / provide-inject 一致

本决策不引入路径级 UI Schema 或库内 `propsSchema` 元编辑。集成路径仍为：

```text
宿主自管状态与参数
  → defineRendererEntry({ tester, renderer, defaultOptions? })
  → JsonSchemaEditor provideEditorRenderers
  → dispatch(tester + rank) → 自定义组件
```

与 ADR-0001 同一扩展模型；本 ADR 固定**槽位树形状**与 **typePanel 对标准 schema 约束的编辑职责**。

## Options considered

- **A. 仅子槽、无 `label` 父槽** — 无法整块替换属性行。**否决**。
- **B. `label` 只换左侧 key+title，子槽含 type/必填/删除仍独立** — 与「整块接管则内部子槽全部失效」的产品确认不符。**否决**。
- **C. 嵌套 `oneOfInput` + `typePanel`** — 与整块 type 面板重叠。**否决**（已删槽）。
- **D. 本决策（父槽 `label` + 同级 `typePanel`，按 type 可替换）** — **采纳**。

## Consequences

- 文档与 playground 以槽位树为准：`/property-label`、`/type-panel`、`/enum-panel`。
- 只换 Choice 选项表也需写整块 enum `typePanel`（可组合导出的 `DefaultOneOfInput`）。
- Spec [`renderer-registry.md`](../specs/renderer-registry.md) 承载可测试需求；本 ADR 不改写 ADR-0001 的 registry 机制，只补齐属性树层级与面板契约。

## Related

- [ADR-0001: JSON Forms–style renderer registry](./0001-jsonforms-style-renderer-registry.md)
- [Spec: Renderer Registry](../specs/renderer-registry.md)
- [usage.md §4](../usage.md)
