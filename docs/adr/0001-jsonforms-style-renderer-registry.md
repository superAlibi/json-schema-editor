# ADR-0001: JSON Forms–style renderer registry (tester + rank)

## Status

Accepted（修订：路径级 `EditorUiSchema` 已裁掉）

## Context

Schema editor 需要可替换的 UI 控件（key / title / oneOf / type / field editors）。初版借鉴 RJSF：`widgets` / `fields` / `templates` 命名表 + `ui:keyWidget` 等路径绑定。

问题：

- 扩展依赖「记住槽位名 + 在 uiSchema 里绑名字」，而不是声明「我能渲染什么」。
- 主题包只能合并 named map，覆盖语义弱于「提高 rank」。
- 同一能力（例如所有 string field）无法用一条规则统一接管。

JSON Forms 用 `{ renderer, tester }[]`：tester 对上下文打分，最高分胜出。更灵活，也更适合主题包 ` [...defaults, ...theme, custom] ` 组合。

本仓库仍在设计阶段，**不做旧 API 兼容**。

## Options considered

- **A. 继续 RJSF named slots** — 已实现，但对「按能力匹配」弱。
- **B. JSON Forms tester + rank（本决策）** — 注册为 entry 数组；dispatch 选最高 rank；早期曾附带路径级 `EditorUiSchema` 作宿主配置（后裁掉）。
- **C. 仅 Vue provide/inject 组件 map** — 框架耦合，主题 rank 与跨框架复用弱。

## Decision

1. `@jse/ui-schema` 以 **`EditorRendererEntry { name, renderer, tester, defaultOptions? }`** 为唯一注册单元。
2. Dispatch 输入为 **`EditorRenderContext`**（至少含 `slot`、`path`、`schema`、可选 `fieldType` / `mode`）。
3. Tester 返回 `number`；`-1`（`NOT_APPLICABLE`）表示不适用；适用者中 **rank 最大** 胜出；并列时 **后注册优先**。
4. **不**暴露路径级 `editorUiSchema` / `ui:renderer` / `ui:options`；覆盖内置靠更高 rank（或 `pathEndsWith` 等路径 tester）。历史上的 `ui:keyWidget` 等命名槽位指令已删除。
5. 主题包通过 **`renderers: EditorRendererEntry[]`** 贡献条目，不再提供 `registry.widgets|fields|templates` map。
6. **宿主自管参数**：自定义控件状态与选项由宿主维护；框架只 provide/inject 渲染上下文，并可将 entry `defaultOptions` 传入组件 `uiOptions`。本仓不提供 `propsSchema` / `UiSchemaEditor` 元编辑闭环，也不做 Form UI Schema 产品。
7. Vue 侧删除 `:components` 简写与 `#key-input` 等 scoped slot 覆盖；统一 `:renderers`（及 theme preset 内的 renderers）。

## Rationale

- 与 JSON Forms 心智模型对齐，降低自定义控件心智负担。
- tester 组合子（`rankWith` / `and` / `or` / `isSlot` / …）比槽位表更可组合。
- 设计阶段无迁移成本，直接切到目标 API 优于长期兼容层。
- 本仓库产品范围是 JSON Schema 编辑与生成；路径 `EditorUiSchema` 与 Form UI 元编辑并进核心会误导接入方。

## Consequences

- **更容易**：主题与业务自定义都变成数组展开；按 slot / schema 类型 / 路径段匹配。
- **更难**：调用方需理解 tester/rank；调试时要看谁赢了 dispatch。
- **破坏性**：`EditorRegistry` / `createComponentRegistry` / `ui:*Widget` / `:components`、路径 `editorUiSchema` / `ui:*`、以及 `UiSchemaEditor` / propsSchema 管线均已移出。
- **后续**：field editors（`StringEditor` 等）也应注册为 `slot: "field"` 的低 rank 默认条目，由 `TypeEditor` dispatch。

## Spec

行为契约见 [`../specs/renderer-registry.md`](../specs/renderer-registry.md)。
