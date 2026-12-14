# ADR-0003: Framework bindings scope (React now; Astro out)

## Status

Accepted

## Context

`@jse-editor/core` 与 `@jse-editor/ui-schema` 为框架无关。视图层需要按动态 UI 框架做适配器（Context / hooks 绑定 store 与 renderer registry）。团队已确认：

1. **不规划 Astro 支持**——Astro 定位为内容站点 / 岛屿架构，不是持续交互的动态 UI 框架；Schema 编辑器的插槽派发与展开态不适合作为一等绑定目标。
2. **现在按现有 ADR 做 React 绑定**——与 `@jse-editor/vue` 对等复用槽位树与 registry（ADR-0001 / ADR-0002）。
3. Solid 等其它动态框架可后续按同一模型追加；不阻塞 React。

## Decision

1. **一等绑定目标**：Vue（已落地）、React（进行中 / `@jse-editor/react`）。
2. **明确排除**：**不**实现、不规划 **Astro** 一等绑定包（文档与路线图中写明排除）。
3. **后续可选**：SolidJS（`packages/solid` 仍为占位）及其它动态 UI 框架；仍须遵守同一 registry 槽位与「宿主自管状态」模型。
4. React 适配器 MUST：
   - 用 Context 替代 Vue provide/inject；
   - 用 `useSyncExternalStore`（或等价）绑定 `createSchemaStore`；
   - 复用 `@jse-editor/ui-schema` 的 tester + rank 与槽位树（含 `label` / `expandSymbol` / `typePanel` / `stringFormat` 等）；
   - 不引入路径级 `editorUiSchema` / Form UI Schema 产品面。

## Consequences

- `docs/architecture.md` 将 `@jse-editor/react` 标为进行中，并写明 Astro 排除。
- Spec 增加 React host 需求（与 Vue host 对等）。
- Playground：Vue 保持完整演示；React 提供最小宿主示例即可。

## Related

- [ADR-0001](./0001-jsonforms-style-renderer-registry.md)
- [ADR-0002](./0002-property-slot-hierarchy-and-type-panels.md)
- [Spec: Renderer Registry](../specs/renderer-registry.md)
