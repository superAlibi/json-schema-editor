# Docs

## 为何是 ADR + Spec（以及多了什么）

对人机协作，2025–2026 常见有效组合仍是：

1. **ADR** — 冻结「为什么选 A 不选 B」；接受后不改写，只被新 ADR supersede。
2. **Spec** — 描述「系统现在必须满足什么」；随实现演进更新。
3. **AGENTS.md** — 薄路由，指向上述文件与命令；避免把 Spec 全文塞进 agent 常驻上下文。

完整 OpenSpec（`changes/proposal/tasks`）在多人并行提案时更有价值；本仓库仍处设计阶段，采用 **ADR + Spec + AGENTS 路由** 即可，不必上完整 change 流水线。

## 目录

| 路径 | 内容 |
| --- | --- |
| [`usage.md`](./usage.md) | 按框架分章（Vue / React）安装与接入，以及共享编辑 / 自定义 renderer |
| [`architecture.md`](./architecture.md) | 包拓扑与分层总览 |
| [`adr/`](./adr/) | 架构决策记录（如 [0001](./adr/0001-jsonforms-style-renderer-registry.md)、[0002](./adr/0002-property-slot-hierarchy-and-type-panels.md)、[0003 框架绑定范围](./adr/0003-framework-bindings-scope.md)、[0004 i18n 外部控制](./adr/0004-i18n-external-control.md)、[0005 bundless ESM](./adr/0005-bundless-esm-packages.md)、[0006 root type](./adr/0006-root-schema-type-control.md)、[0007 无官方 theme / 保留 ui-schema](./adr/0007-no-official-themes-keep-ui-schema.md)、[0008 框架包无内置 UI](./adr/0008-framework-bindings-no-builtin-ui.md)） |
| [`specs/`](./specs/) | 能力规格（如 [renderer-registry](./specs/renderer-registry.md)、[i18n](./specs/i18n.md)、[root-type](./specs/root-type.md)） |
| [`jsonjoy-builder-gap.md`](./jsonjoy-builder-gap.md) | 外部对标缺口 |

人读浏览站：[`apps/docs`](../apps/docs)（Astro Starlight，三栏由浅入深）。`pnpm sync-docs` 从本目录生成页面（源真相仍在这里）；Vue/React 交互案例以 islands 维护在文档站；不做站级内容 i18n。编辑器绑定不做 Astro。

## 写新决策时

1. 在 `docs/adr/` 新增 `NNNN-slug.md`（序号递增）。
2. 若改变对外行为，同步更新或新增 `docs/specs/*.md`。
3. 需要时在 `AGENTS.md` / `architecture.md` 加一行指针（不要复制正文）。
