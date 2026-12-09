# `@jse/docs`

Astro 文档站（**不是**编辑器 Astro 绑定）。

- 渲染仓库根目录 [`docs/`](../../docs/)（usage / architecture / ADR / specs）——不复制正文。
- 将 [`@jse/playground`](../playground) 的 Vue 页面以 **Vue islands**（`client:only="vue"`）嵌入 `/demos/*`。
- React 示例后续可用 `@astrojs/react` 嵌同一站；与并行中的 React schema binding 无关。

## 运行

```bash
# 仓库根目录
pnpm install
pnpm --filter @jse/core build && pnpm --filter @jse/ui-schema build && pnpm --filter @jse/vue build
pnpm --filter @jse/vue-shadcn build && pnpm --filter @jse/vue-nuxtui build   # demos 主题包
pnpm --filter @jse/docs dev
# → http://0.0.0.0:4321
```

构建静态站：

```bash
pnpm --filter @jse/docs build
pnpm --filter @jse/docs preview
```

## 结构

```text
apps/docs/
  astro.config.mjs          # @astrojs/vue + alias → playground / docs
  src/
    layouts/DocsLayout.astro
    lib/repoDocs.ts         # 读取并渲染 ../../docs/*.md
    lib/demos.ts            # playground 路由目录
    components/islands/
      PlaygroundDemoIsland.vue   # provide locale/theme，动态 import playground 页
    pages/
      index.astro
      guide/[slug].astro    # usage / architecture / …
      adr/[slug].astro
      specs/[slug].astro
      demos/[id].astro      # Vue islands
```

Vite aliases：

| Alias | Target |
| --- | --- |
| `@repo-docs` | 仓库 `docs/` |
| `@playground` | `apps/playground/src` |

## 与 playground 的关系

| | Playground | Docs site |
| --- | --- | --- |
| 用途 | 完整交互 demo 壳 | 文档浏览 + 嵌入式 islands |
| 命令 | `pnpm --filter @jse/playground dev` | `pnpm --filter @jse/docs dev` |
| 源码 | 页面权威实现 | import 同一 `.vue` 文件 |
