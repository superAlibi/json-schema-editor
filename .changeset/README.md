# Changesets

本仓库用 [Changesets](https://github.com/changesets/changesets) 管理 `@jse-editor/*` **可发布**包的版本与 changelog。

`@jse-editor/docs`（文档站）为 **private**，已在 `config.json` 的 `ignore` 中，**不会**经 `changeset publish` / `pnpm release` 推上 npm。

日常约定见 [`docs/publishing.md`](../docs/publishing.md)。

```bash
pnpm changeset            # 记录一次用户可见变更
pnpm version-packages     # 消费 changeset → bump 版本 + 写 CHANGELOG
pnpm release              # 仅 build packages/** 后 publish（需登录 @jse-editor scope）
```
