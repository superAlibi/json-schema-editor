# AGENTS.md

短入口：读这里拿地图，再按需打开 ADR / Spec。不要把长规范复制进本文件。

## 文档地图

| 路径 | 回答什么 |
| --- | --- |
| [`docs/README.md`](./docs/README.md) | 文档怎么组织 |
| [`docs/usage.md`](./docs/usage.md) | 按框架分章（Vue / React）安装与接入；共享编辑 / 自定义 renderer（集成方） |
| [`docs/architecture.md`](./docs/architecture.md) | 系统全景（会随实现更新） |
| [`docs/adr/`](./docs/adr/) | **为什么**这样定（决策，接受后不改写，只 supersede） |
| [`docs/specs/`](./docs/specs/) | **系统现在怎样表现**（RFC 2119 需求） |
| [`docs/jsonjoy-builder-gap.md`](./docs/jsonjoy-builder-gap.md) | 与 jsonjoy-builder 的缺口跟踪 |
| [`docs/publishing.md`](./docs/publishing.md) | npm 发布与 Changesets 版本约定 |
| [`apps/docs`](./apps/docs) | Astro **Starlight** 文档站（由浅入深侧栏；Vue/React islands；可独立 `build:site` / Cloudflare Pages 发布；**非** Astro 编辑器绑定；不做站级 i18n） |

组织原则（相对纯 ADR+Spec 的补充）：**ADR = 决策记忆，Spec = 当前真相，AGENTS.md = 路由**。不引入完整 OpenSpec `changes/` 流水线，除非变更开始需要并行提案评审。

## 包与命令

```text
@jse-editor/core → @jse-editor/ui-schema → @jse-editor/vue → @jse-editor/vue-nuxt
                       ↘ @jse-editor/react → @jse-editor/react-shadcn
                       ↘ @jse-editor/docs (Astro Starlight + Vue/React demo islands)
```

```bash
pnpm test
pnpm typecheck
pnpm --filter @jse-editor/ui-schema build && pnpm --filter @jse-editor/vue build && pnpm --filter @jse-editor/vue-nuxt build
pnpm --filter @jse-editor/react build && pnpm --filter @jse-editor/react-shadcn build
pnpm docs                            # 或 pnpm --filter @jse-editor/docs dev → http://0.0.0.0:4320
pnpm --filter @jse-editor/docs run build:site   # 独立静态构建 → apps/docs/dist
pnpm changeset                       # 记录用户可见变更（发版前）
pnpm version-packages                # bump 版本 + 写 changelog
pnpm release                         # 仅 packages/** build + changeset publish（不含 docs；需 npm 登录）
```

框架范围：Vue + React 一等绑定；**不做 Astro 编辑器绑定**（见 ADR-0003）。文档站可用 Astro。`@jse-editor/docs` **保持 private，不发布到 npm**。

## 硬约束

- 数据 JSON Schema 与 UI 定义分离；store 产出的 schema 不得带 `ui:*`。
- 根 schema type 控制面在 `@jse-editor/core`（`rootType` / `getRootType` / `applyRootType` / `resolveRootTypeControl` / `setRootType`），框架绑定只接线；见 ADR-0006 / ADR-0009 与 `docs/specs/root-type.md`。
- 可视化 `jse-toolbar` 可定制：插槽 / render props + `toolbarActions`（添加字段 / 修改分组 / 全屏）；见 ADR-0010 与 `docs/specs/visual-toolbar.md`。
- UI 自定义组件走 **renderer registry（tester + rank）**，见 ADR-0001；属性树槽位层级 / `typePanel` 契约见 ADR-0002 与 `docs/specs/renderer-registry.md`。
- `@jse-editor/ui-schema` **保持独立包**（不并入 core；见 ADR-0007）。框架包（`@jse-editor/vue` / `@jse-editor/react`）**无内置 UI 绑定**；Vue 默认可编辑 UI 在 **`@jse-editor/vue-nuxt`**，React 在 **`@jse-editor/react-shadcn`**（见 ADR-0008）。已删除历史 `@jse-editor/vue-shadcn` / `@jse-editor/vue-nuxtui` / `packages/themes`。
- 文案外部控制：`locale` + `messages` / `registerLocale`（core 纯函数），见 ADR-0004 与 `docs/specs/i18n.md`；不做完整 i18n 框架。
- 新增架构级决策：先写 / 更新 ADR，再改 Spec，再改代码。
- 不擅自加运行时依赖；renderer set 包保持可选（宿主也可自组 `renderers`）。
- 可发布包产物为 **bundless ESM-only**（见 ADR-0005）；勿再改回单入口 Vite lib bundle / CJS。
