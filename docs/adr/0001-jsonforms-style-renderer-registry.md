# ADR-0001: JSON Forms–style renderer registry (tester + rank)

## Status

Accepted（修订：路径级 `EditorUiSchema` / `ui:*` 已裁掉；`field` → `typePanel`；去掉嵌套 `oneOfInput`；新增父槽 `label`）

**部分 supersede：** 官方主题包 / 换肤产品面见 [ADR-0007](./0007-no-official-themes-keep-ui-schema.md)。本 ADR 的 registry（tester + rank）与插槽模型仍然有效。

## Context

Schema editor 需要可替换的 UI 控件（key / title / type selector / per-type expansion panels）。初版借鉴 RJSF：`widgets` / `fields` / `templates` 命名表 + `ui:keyWidget` 等路径绑定。

问题：

- 扩展依赖「记住槽位名 + 在 uiSchema 里绑名字」，而不是声明「我能渲染什么」。
- 主题包只能合并 named map，覆盖语义弱于「提高 rank」。
- 同一能力（例如所有 string 展开面板）无法用一条规则统一接管。
- 嵌套细槽（如仅换 Choice 选项表的 `oneOfInput`）与整块 `typePanel` 重叠，扩展面变厚。

JSON Forms 用 `{ renderer, tester }[]`：tester 对上下文打分，最高分胜出。更灵活，也更适合主题包 ` [...defaults, ...theme, custom] ` 组合。

本仓库仍在设计阶段，**不做旧 API 兼容**。

## Product boundary（本仓）

| 做 | 不做 |
| --- | --- |
| JSON Schema **编辑与生成** | Form UI Schema / 业务表单控件映射产品 |
| 自定义插槽：父槽 **`label`** → `keyInput` / `titleInput` / `typeSelector` / `requiredToggle` / `deleteButton`；同级 **`typePanel`** | 路径级 `editorUiSchema` / `ui:*`；嵌套细槽如 `oneOfInput` |
| 宿主自管自定义控件状态与参数；框架只 provide/inject 渲染上下文 | `UiSchemaEditor` / entry `propsSchema` 元编辑闭环 |

Form UI 若需要，后续另开 apps/ 或独立仓，**不回流**进本编辑器核心。

## Options considered

- **A. 继续 RJSF named slots** — 已实现，但对「按能力匹配」弱。**否决**（作为主模型）。
- **B. JSON Forms tester + rank（本决策）** — 注册为 entry 数组；dispatch 选最高 rank。早期曾附带路径级 `EditorUiSchema` 作宿主配置；**路径层已裁掉**，只保留 registry + 插槽。
- **C. 仅 Vue provide/inject 组件 map** — 框架耦合，主题 rank 与跨框架复用弱。**否决**。
- **D. 路径级 `EditorUiSchema` + `ui:*` 强制/配参** — 易与 Form UI Schema 混淆，且与「宿主自管 + 插槽 rank」重复。**否决并删除**。
- **E. 库内 propsSchema / UiSchemaEditor 元编辑** — Form UI 产品气味。**否决并删除**。
- **F. 保留嵌套 `oneOfInput` + `typePanel`** — 细粒度方便只换选项表，但与「整块 typePanel 已可覆盖 enum」重叠。**否决嵌套槽**；Choice 定制走 enum `typePanel`。

## Decision

1. `@jse-editor/ui-schema` 以 **`EditorRendererEntry { name, renderer, tester, defaultOptions? }`** 为唯一注册单元。
2. Dispatch 输入为 **`EditorRenderContext`**（至少含 `slot`、`path`、`schema`、可选 `fieldType` / `mode`）。**不含**路径解析出的 `uiNode`。
3. Tester 返回 `number`；`-1`（`NOT_APPLICABLE`）表示不适用；适用者中 **rank 最大** 胜出；并列时 **后注册优先**。
4. **不**暴露路径级 `editorUiSchema` / `ui:renderer` / `ui:options` / 相关 `ui:*`。覆盖内置靠更高 rank（路径细分可用 `pathEndsWith` 等 tester）。历史上的 `ui:keyWidget` 等命名槽位指令已删除。
5. 主题包通过 **`renderers: EditorRendererEntry[]`** 贡献条目，不再提供 `registry.widgets|fields|templates` map。
6. **宿主自管参数**：自定义控件状态与选项由宿主维护；框架只 provide/inject 渲染上下文，并可将 entry `defaultOptions` 传入组件 `uiOptions`。
7. Vue 侧删除 `:components` / `:registry` 简写、`#key-input` 等 scoped slot 覆盖、以及 `:editor-ui-schema`；统一 `:renderers`（及 theme preset 内的 renderers）。扩展点仅为 `{ renderer, tester }[]`（`defineRendererEntry` + `rankWith` / `isSlot`），不做 RJSF 式 `widgets` / `fields` map 或 `ui:keyWidget` 等命名槽位绑定。
8. Per-type 展开面板槽位名为 **`typePanel`**（取代预留名 `field`）；可用 `fieldTypeIs` 匹配任意 `EditorFieldType`（含 `enum`）。
9. **不**暴露嵌套 `oneOfInput` 槽；内置 Choice 选项表由默认 enum `typePanel`（`OneOfEditor`）直接组合 `DefaultOneOfInput`。
10. 无匹配 `typePanel`、或自定义 `typeSelector` 下当前 type 不在启用选项中时，**不渲染**展开面板占位。
11. 可选父槽 **`label`**：无内置 entry；宿主注册后整块接管属性行 chrome（**含展开符号**），并抑制 `LABEL_CHILD_SLOTS`（含 `expandSymbol`）。未注册时子槽（含 `expandSymbol`）可各自覆盖。

## Rationale

- 与 JSON Forms 心智模型对齐（tester + rank），同时把「路径 UI Schema」从核心 API 拿掉，避免接入方当成 Form UI 产品。
- tester 组合子（`rankWith` / `and` / `or` / `isSlot` / `pathEndsWith` / …）比槽位表或路径 `ui:*` 更可组合。
- 设计阶段无迁移成本，直接切到目标 API 优于长期兼容层。
- 扩展面收口为 key / title / typeSelector / typePanel 四槽，避免「面板已开放却仍保留嵌套细槽」的双重心智。

## Consequences

- **更容易**：主题与业务自定义都变成数组展开；按 slot / schema 类型 / 路径段 matcher 匹配；参数留在宿主。
- **更难**：调用方需理解 tester/rank；调试时要看谁赢了 dispatch；只换 Choice 选项表也要写整块 enum `typePanel`（可组合 `DefaultOneOfInput`）。
- **破坏性（已落地）**：`EditorRegistry` / `createComponentRegistry` / `ui:*Widget` / `:components` / `:registry`、路径 `editorUiSchema` / `ui:*`、`UiSchemaEditor` / propsSchema、以及 **`oneOfInput` 槽 / `OneOfInputField`** 均已移出。未发布前不保留旧 API 兼容层或面向集成方的迁移提示。
- **typePanel（已落地）**：内置编辑器以 `slot: "typePanel"` + `fieldTypeIs(...)` 注册；宿主可用更高 rank 覆盖**任意** type。
- **未知 / 不支持 type**：无匹配 `typePanel` 时不渲染占位空白；当宿主替换了 `typeSelector` 且当前 type 不在启用选项中时，展开面板不予展示。

## Spec / follow-on

行为契约见 [`../specs/renderer-registry.md`](../specs/renderer-registry.md)。  
属性树槽位层级与 `typePanel` 对标准 schema 约束的编辑职责见 [ADR-0002](./0002-property-slot-hierarchy-and-type-panels.md)。  
框架绑定范围（React 进行中、**不做 Astro**）见 [ADR-0003](./0003-framework-bindings-scope.md)。
