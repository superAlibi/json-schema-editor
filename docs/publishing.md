# 发布与版本（Changesets）

npm scope：`@jse-editor`。可发布包当前 **fixed** 同版本（见 `.changeset/config.json`）。

## 可发布包

| 包 | 备注 |
| --- | --- |
| `@jse-editor/core` | 领域层 |
| `@jse-editor/ui-schema` | 槽位 / registry 契约（随依赖图公开发布） |
| `@jse-editor/vue` / `@jse-editor/react` | 框架绑定（无内置 UI） |
| `@jse-editor/vue-nuxt` / `@jse-editor/react-shadcn` | 默认可编辑 renderer set |

## 绝不发布到 npm

| 包 / 项目 | 原因 |
| --- | --- |
| `@jse-editor/docs` | 文档站（Astro）；`package.json` 必须保持 `"private": true`；Changesets `ignore` 已列入；站点发布走 Cloudflare Pages / `pnpm docs` 部署，**不是** `changeset publish` |
| `jse-monorepo`（根） | 私有 workspace 根 |

`pnpm release` 只构建 `packages/**` 再 `changeset publish`，不会把 docs 推上 npm。勿去掉 docs 的 `private`，勿把它加入 `.changeset` 的 `fixed` 列表。

## 开发约定

有用户可见变更的 PR，合并前增加 changeset：

```bash
pnpm changeset
```

选择涉及的包与 bump 类型（major / minor / patch）。fixed 模式下任一可发布包入选会带动整组同版本。

仅文档 / 内部工具 / 无对外行为变化的 PR 可跳过 changeset。

## 发版流程

1. 登录有 `@jse-editor` publish 权限的 npm 账号。
2. 在干净的 `main`（或发版分支）上：

```bash
pnpm version-packages   # 消费 .changeset/*.md → bump version + 各包 CHANGELOG
# review diff 后提交
pnpm release            # 仅 build packages/** + changeset publish（不含 docs）
```

`workspace:*` 会在 publish 时写成真实版本。scoped 可发布包已设 `publishConfig.access: "public"`。`@jse-editor/docs` 不在此路径内。

首次发布前可用：

```bash
pnpm -r --filter './packages/*' publish --dry-run
```

检查 `files` / `exports` / 产物是否齐全（需已 `pnpm build`）。

## 与根 CHANGELOG

历史根 [`CHANGELOG.md`](../CHANGELOG.md) 仍可保留总览；发版后各包目录会有 Changesets 生成的 `CHANGELOG.md`。新发布说明以 Changesets 为准。

## 尚未接入

- 自动 GitHub Action（`changesets/action`）可后续再加；本文件只落地 CLI 与约定。
- 不在此流程内真正 `publish`，除非维护者显式执行 `pnpm release`。
