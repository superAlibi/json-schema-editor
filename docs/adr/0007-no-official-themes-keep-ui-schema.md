# ADR-0007: No official themes; keep `@jse-editor/ui-schema` as slot contract

## Status

Accepted

部分 supersede [ADR-0001](./0001-jsonforms-style-renderer-registry.md) 中「官方主题包 / ThemePreset 作为产品面」的叙述；**不** supersede registry（tester + rank）与插槽模型本身。

**部分被 supersede：** §1.3「功能默认 renderers 继续保留在框架绑定包内」作为目标产品面 → 见 [ADR-0008](./0008-framework-bindings-no-builtin-ui.md)（框架包无内置 UI 绑定；外观来自外部主题库 / 宿主 renderers）。无官方 theme 与 ui-schema 独立包仍以本 ADR 为准。

## Context

产品已确认：

1. 集成方使用 Vue / React 等框架，宿主侧已有大量 UI 组件与设计系统。
2. 再维护官方 theme pack（如 `@jse-editor/vue-shadcn`、`@jse-editor/vue-nuxtui`、`packages/themes`）与宿主 UI **重复**，维护成本高、覆盖面又窄（现仅换 key/title）。
3. 外观应交给宿主：用更高 rank 的自定义 renderer（插件）对接宿主控件。
4. `@jse-editor/ui-schema` 仍要保留：它定义插槽如何声明、tester/rank 派发与 slot context 契约（见 ADR-0001 / ADR-0002）。
5. 曾讨论是否把 `@jse-editor/ui-schema` **并入** `@jse-editor/core`；产品已确认：**保持独立包，不并入 core**。

此前设计判断见项目 store `internal/external-render-design.md`：须区分「主题/换肤」与「功能默认 renderers」。

## Decision

### 1. 无官方 theme 产品面

1. **不**再将官方主题包作为一等产品维护或推荐：`@jse-editor/vue-shadcn`、`@jse-editor/vue-nuxtui`、`packages/themes`（预留）视为待移除 / 不再扩展。
2. **外观**由宿主 UI 框架 + 自定义 `EditorRendererEntry[]`（或宿主自组的 preset）提供；文档主路径是 `:renderers` / `renderers`，不是「选一个官方皮肤」。
3. 框架绑定包（`@jse-editor/vue` / `@jse-editor/react`）内的 **功能默认 renderers**（rank 1 行内槽与 `typePanel`）**不是主题**，继续保留，避免无插件空白、并承载 Schema 编辑语义。
4. 壳层可选 CSS（`--jse-*` / Tailwind class 合并）可保留为轻量 chrome 钩子；**不**承诺多皮肤矩阵，也不再以「主题包」叙事推广。
5. `EditorThemePreset` 类型若仍存在，仅作**宿主自组** tokens/classes/renderers 的便利结构；**官方不发布**基于该类型的 theme pack。后续实现裁剪可另开变更删除类型或收窄 API，不阻塞本决策。

### 2. 保留 `@jse-editor/ui-schema` 为独立包（已确认）

1. **`@jse-editor/ui-schema` MUST 保持独立包**，**不得**并入 `@jse-editor/core`（产品已确认）。职责：renderer registry、tester 组合子、slot / context 类型、dispatch。跨 Vue/React 的扩展轴，不是主题。
2. 槽位树与 `typePanel` 职责仍以 [ADR-0002](./0002-property-slot-hierarchy-and-type-panels.md) 与 [`specs/renderer-registry.md`](../specs/renderer-registry.md) 为准。
3. 分层边界固定：`@jse-editor/core` = 数据 Schema / store；`@jse-editor/ui-schema` = 编辑器 UI 契约。只消费 schema 的工具不必拖 registry；契约与领域模型可独立 semver。
4. 若将来要重新考虑合并，MUST 用新 ADR **supersede** 本条，并同步 Spec / 代码；在此之前不得合并。

### 3. 曾考虑的并入选项（否决）

| | **独立 `@jse-editor/ui-schema`（已采纳）** | **并入 `@jse-editor/core`（否决）** |
| --- | --- | --- |
| **边界** | core = 数据；ui-schema = UI 契约；与「schema 不得带 `ui:*`」清晰。 | 单包更简单，但边界靠目录约定。 |
| **依赖** | 纯 schema 消费者不拖 registry。 | 依赖 core 即见 slot 类型。 |
| **版本** | 契约与领域可不同步。 | 改槽位也动 core 大版本。 |

## Consequences

- `AGENTS.md` / `architecture.md` / `usage.md`：去掉「官方 theme pack」主路径；强调宿主 renderer 与保留的功能默认。
- Spec：官方主题包不再是需求；`theme` / `themePreset` 若仍暴露，语义为宿主便利，非官方皮肤目录。
- 实现跟进（见 [ADR-0008](./0008-framework-bindings-no-builtin-ui.md)）：已删除 `@jse-editor/vue-shadcn`、`@jse-editor/vue-nuxtui`、`packages/themes`；Vue / React 默认可编辑 UI 分别在 `@jse-editor/vue-nuxt` / `@jse-editor/react-shadcn`。
- ADR-0001 中「主题包 `[...defaults, ...theme, custom]`」改为「defaults + 宿主 renderers（可选自组 preset）」理解。

## Related

- [ADR-0001](./0001-jsonforms-style-renderer-registry.md)（registry；主题产品面由本 ADR 收口）
- [ADR-0002](./0002-property-slot-hierarchy-and-type-panels.md)
- [ADR-0003](./0003-framework-bindings-scope.md)
- [Spec: Renderer Registry](../specs/renderer-registry.md)
- [`architecture.md`](../architecture.md)
- [`usage.md`](../usage.md)
