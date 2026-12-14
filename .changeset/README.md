# Changesets

本仓库用 [Changesets](https://github.com/changesets/changesets) 管理 `@jse-editor/*` 可发布包的版本与 changelog。

日常约定见 [`docs/publishing.md`](../docs/publishing.md)。

```bash
pnpm changeset            # 记录一次用户可见变更
pnpm version-packages     # 消费 changeset → bump 版本 + 写 CHANGELOG
pnpm release              # 构建后 publish 到 npm（需登录 @jse-editor scope）
```
