# ADR-0008: Framework bindings without built-in UI (JSON Forms–style split)

## Status

Accepted

部分 supersede [ADR-0007](./0007-no-official-themes-keep-ui-schema.md) §1.3 中「框架绑定包内继续保留功能默认 renderers」作为**目标产品面**的表述。  
**不** supersede：无官方 theme pack、外观交给宿主 / 外部 renderer、以及 `@jse/ui-schema` 保持独立包（仍以 ADR-0007 为准）。

## Context

[ADR-0007](./0007-no-official-themes-keep-ui-schema.md) 已确认不维护官方 theme pack，外观由宿主自定义 `renderers` 对接。产品进一步要求对齐 **JSON Forms** 的包拆分模式（社区常称「core / 框架绑定 / 独立 renderer set」；本仓以该模式为参照，不绑定某一具体 Studio 产品）：

| JSON Forms | 本仓库目标 |
| --- | --- |
| `@jsonforms/core` | `@jse/core`（+ 独立契约包 `@jse/ui-schema`） |
| `@jsonforms/react` / `@jsonforms/vue`（**无**控件外观） | `@jse/react` / `@jse/vue`（**无**内置 UI 绑定） |
| `@jsonforms/material-renderers`、`vue-vuetify` 等**外部** renderer set | **外部**主题库 / 宿主自组 `EditorRendererEntry[]`（**无**官方一等 theme 包） |

动机：

1. 集成方已有设计系统；框架包内嵌任何具体控件外观都会与宿主 UI 打架，并暗示「官方皮肤」。
2. 与 ADR-0001 registry（tester + rank）一致：控件可替换性的前提是绑定层不独占 UI。
3. 历史上的 `@jse/vue-shadcn` / `@jse/vue-nuxtui` 已标为非产品面（ADR-0007）；继续把「功能默认」绑在 `@jse/vue` / `@jse/react` 内，仍模糊「绑定」与「外观」边界。

## Decision

1. **框架绑定包无内置 UI 绑定（目标产品面）**  
   `@jse/vue` / `@jse/react` MUST 定位为框架适配器：接线 `createSchemaStore`、提供 Context / provide·inject、派发 registry、属性树壳与扩展点。它们 MUST NOT 将某一 UI 组件库或一套官方控件外观作为产品绑定。

2. **外观与控件来源**  
   控件外观与交互控件 MUST 来自：
   - **外部主题 / renderer 库**（社区或宿主维护的 `EditorRendererEntry[]` 集合）；和 / 或  
   - **宿主直接注册**的更高 rank `renderers`。  
   与 JSON Forms「框架包 + 独立 renderer set」同构；**不**恢复官方 `@jse/theme-*` 产品面（ADR-0007）。

3. **与 ADR-0007 的关系**  
   - 无官方 theme、ui-schema 独立：不变。  
   - ADR-0007 §1.3「功能默认 renderers 继续保留在绑定包内」不再作为目标产品面；若代码中仍有 rank 1 回退控件，视为**过渡实现**，删除 / 外置另开 follow-up，不阻塞本决策文档化。

4. **文档与归属**  
   文档 MUST 以本拆分为主路径描述 `@jse/vue` / `@jse/react`。不再将 `gcasotti/jsonschema-builder-vue` 列为推荐基线或归属参考（含其 demo / 仓库链接）。对标与致谢以 `jsonjoy-builder`、JSON Forms、（历史）RJSF 等为准。

## Consequences

- `AGENTS.md` / `architecture.md` / `usage.md` / README：框架包 = 无 UI 绑定；外观 = 外部主题库 + 宿主 renderers；引用 ADR-0008。
- Spec：明确「绑定包不提供官方 UI 绑定」；过渡期若仍注册 rank 1 回退，不得表述为官方 theme 或长期产品承诺。
- 实现跟进（**本 ADR 文档提交可不含删代码**）：外置或删除绑定包内默认控件、移除 legacy theme 包、docs demo 只演示宿主 / 外部 renderer——另开 PR。
- ADR-0003（Vue + React 一等绑定、不做 Astro）仍然有效；本 ADR 只收紧「绑定包里有什么」。

## Related

- [ADR-0001](./0001-jsonforms-style-renderer-registry.md)
- [ADR-0003](./0003-framework-bindings-scope.md)
- [ADR-0007](./0007-no-official-themes-keep-ui-schema.md)
- [Spec: Renderer Registry](../specs/renderer-registry.md)
- [`architecture.md`](../architecture.md)
- [`usage.md`](../usage.md)
- [JSON Forms Architecture](https://jsonforms.io/docs/architecture)
