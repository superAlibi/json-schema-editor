# `@jse/docs`

Astro **Starlight** 文档站（**不是**编辑器 Astro 绑定）。

- 三栏文档布局：左侧栏 · 正文 · 右侧本页 TOC（Starlight 默认）
- 侧栏由浅入深：**开始 → 自定义组件 / Vue 示例 → 深入（架构 / ADR / Specs）**
- 仓库 [`docs/`](../../docs/) 仍是 Markdown 源真相；`pnpm sync-docs` 生成对应页面
- playground Vue 页以 `client:only="vue"` islands 嵌入 `/demos/*`
- **不做站级内容国际化**（Starlight UI 固定简体中文 chrome）
- [致谢](./src/content/docs/about/acknowledgements.mdx)页 + 页脚入口（对齐 README / NOTICE）
- React 示例后续可用 `@astrojs/react` 嵌同一站

## 运行 / 预览

```bash
# 仓库根目录
pnpm install
pnpm --filter @jse/core build && pnpm --filter @jse/ui-schema build && pnpm --filter @jse/vue build
pnpm --filter @jse/vue-shadcn build && pnpm --filter @jse/vue-nuxtui build   # demos 主题
pnpm docs
# → http://0.0.0.0:4321
```

静态构建：

```bash
pnpm --filter @jse/docs build
pnpm --filter @jse/docs preview
```

## 结构

```text
apps/docs/
  astro.config.mjs              # Starlight sidebar + @astrojs/vue
  scripts/sync-repo-docs.mjs    # docs/ → src/content/docs/deep|guides
  scripts/generate-demo-pages.mjs
  src/content/docs/
    index.mdx                   # splash
    guides/                     # 开始 / 用法 / 自定义概览
    demos/*.mdx                 # Vue islands
    deep/                       # architecture · adr · specs
  src/components/islands/PlaygroundDemoIsland.vue
```

改了仓库 `docs/*.md` 后跑一次 `pnpm --filter @jse/docs sync-docs`（`dev` / `build` 会自动 pre 跑）。
