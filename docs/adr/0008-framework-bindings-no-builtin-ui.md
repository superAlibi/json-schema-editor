# ADR-0008: Framework bindings without built-in UI (JSON Forms–style split)

## Status

Accepted

部分 supersede [ADR-0007](./0007-no-official-themes-keep-ui-schema.md) §1.3 中「框架绑定包内继续保留功能默认 renderers」作为**目标产品面**的表述。  
**不** supersede：去掉历史上的「仅换 key/title 的官方 theme pack」、以及 `@jse-editor/ui-schema` 保持独立包（仍以 ADR-0007 为准）。  
**实现补充：** Vue 侧一等 **renderer set** 为 [`@jse-editor/vue-nuxt`](../../packages/vue-nuxt)（Nuxt UI）；React 侧为 [`@jse-editor/react-shadcn`](../../packages/react-shadcn)（shadcn/ui）。这不是 ADR-0007 否决的「仅换 key/title 的 theme pack」，而是与 JSON Forms `*-renderers` 同构的独立包。

## Context

[ADR-0007](./0007-no-official-themes-keep-ui-schema.md) 已确认不维护历史上的 theme pack（`@jse-editor/vue-shadcn` / `@jse-editor/vue-nuxtui` / `packages/themes`），外观由宿主自定义 `renderers` 对接。产品进一步要求对齐 **JSON Forms** 的包拆分模式（社区常称「core / 框架绑定 / 独立 renderer set」）：

| JSON Forms | 本仓库 |
| --- | --- |
| `@jsonforms/core` | `@jse-editor/core`（+ 独立契约包 `@jse-editor/ui-schema`） |
| `@jsonforms/react` / `@jsonforms/vue`（**无**控件外观） | `@jse-editor/react` / `@jse-editor/vue`（**无**内置 UI 绑定） |
| `@jsonforms/material-renderers`、`vue-vuetify` 等 renderer set | **`@jse-editor/vue-nuxt`**（Nuxt UI）/ **`@jse-editor/react-shadcn`**（shadcn/ui）与 / 或宿主自组 `EditorRendererEntry[]` |

动机：

1. 集成方已有设计系统；框架包内嵌任何具体控件外观都会与宿主 UI 打架，并暗示「绑定 = 皮肤」。
2. 与 ADR-0001 registry（tester + rank）一致：控件可替换性的前提是绑定层不独占 UI。
3. 历史上的 `@jse-editor/vue-shadcn` / `@jse-editor/vue-nuxtui`（仅覆盖 key/title）已删除；「功能默认」迁到独立 renderer set，边界清晰。

## Decision

1. **框架绑定包无内置控件外观**  
   `@jse-editor/vue` / `@jse-editor/react` MUST 定位为框架适配器：接线 `createSchemaStore`、提供 Context / provide·inject、派发 registry、扩展点，以及**编辑器布局壳与插槽派发器**（如 `JsonSchemaEditor` 分栏壳、`SchemaPropertyEditor` 行布局、`*Field` 槽位派发）。它们 MUST NOT 将某一 UI 组件库（`JseButton` / `AddFieldButton` / type editors / Default* 控件）作为产品绑定。壳通过 inject / Context 消费主题包提供的 `AddFieldButton`，并通过 `defaultRenderers` prop 接入主题 renderer set。

2. **外观与控件来源**  
   具体控件外观与交互控件 MUST 来自：
   - **独立 renderer set 包**（Vue：`@jse-editor/vue-nuxt`；React：`@jse-editor/react-shadcn`）——含 `AddFieldButton`、type editors、Default* / 主题 primitives，以及对外的 `JsonSchemaEditor` 包装（注入默认 renderers + Add Field）；和 / 或  
   - **宿主直接注册**的更高 rank `renderers`。  
   与 JSON Forms「框架包 + 独立 renderer set」同构。**不**恢复仅换肤的 `@jse-editor/vue-shadcn` / `@jse-editor/vue-nuxtui` / `packages/themes`（ADR-0007；本实现已删除）。

3. **与 ADR-0007 的关系**  
   - 无「官方 theme pack」叙事、ui-schema 独立：不变。  
   - ADR-0007 §1.3「功能默认 renderers 继续保留在绑定包内」不再作为目标；Vue 默认可编辑 UI 在 `@jse-editor/vue-nuxt`；React 在 `@jse-editor/react-shadcn`。

4. **文档与归属**  
   文档 MUST 以本拆分描述 `@jse-editor/vue` + `@jse-editor/vue-nuxt` 与 `@jse-editor/react` + `@jse-editor/react-shadcn`。不再将 `gcasotti/jsonschema-builder-vue` 列为推荐基线。对标与致谢以 `jsonjoy-builder`、JSON Forms、（历史）RJSF 等为准。

## Consequences

- `AGENTS.md` / `architecture.md` / `usage.md` / README：框架包无 UI；`@jse-editor/vue-nuxt` / `@jse-editor/react-shadcn` = 各框架默认 renderer set + `JsonSchemaEditor`。
- Spec：绑定包不提供官方 UI 绑定；默认 UI 文档分别指向 vue-nuxt / react-shadcn。
- 实现：删除 `@jse-editor/vue-shadcn`、`@jse-editor/vue-nuxtui`、`packages/themes`；docs Vue demo → `@jse-editor/vue-nuxt`，React demo → `@jse-editor/react-shadcn`。
- ADR-0003（Vue + React 一等绑定、不做 Astro）仍然有效。

## Related

- [ADR-0001](./0001-jsonforms-style-renderer-registry.md)
- [ADR-0003](./0003-framework-bindings-scope.md)
- [ADR-0007](./0007-no-official-themes-keep-ui-schema.md)
- [Spec: Renderer Registry](../specs/renderer-registry.md)
- [`architecture.md`](../architecture.md)
- [`usage.md`](../usage.md)
- [JSON Forms Architecture](https://jsonforms.io/docs/architecture)
