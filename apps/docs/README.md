# `@jse-editor/docs`

Astro **Starlight** 文档站（**不是**编辑器 Astro 绑定）。`package.json` 为 **`"private": true`**——**不要**发布到 npm；站点用 Cloudflare Pages / `build:site` 部署。Changesets 已 `ignore` 本包。

可**独立构建 / 独立发布**为静态站点（非 npm）。

- 三栏文档布局：左侧栏 · 正文 · 右侧本页 TOC（Starlight 默认）
- 侧栏由浅入深：**开始 → 自定义组件（Vue / React 示例）→ 深入（架构 / ADR / Specs）→ 关于**
- **单一文档站**：Vue/React demo 都嵌在本站；不另开独立 demo 站。Demo 页用 **splash 全宽** + `not-content` / CSS 隔离，避免 Starlight 主题打乱编辑器行布局
- 仓库 [`docs/`](../../docs/) 仍是 Markdown 源真相；`pnpm sync-docs` 生成对应页面
- Vue / React 交互案例以 islands 嵌入（`client:only="vue"` / `client:only="react"`）；源码在 `src/demos/`
- Vue demo：**颜色模式跟随 Starlight**（亮/暗自适应）；可编辑 UI 来自 **`@jse-editor/vue-nuxt`**（Nuxt UI）
- **不做站级内容国际化**（Starlight UI 固定简体中文 chrome）
- [致谢](./src/content/docs/about/acknowledgements.mdx)页 + 页脚入口（对齐 README / NOTICE）

## 本地开发

```bash
# 仓库根目录
pnpm install
pnpm --filter @jse-editor/core build && pnpm --filter @jse-editor/ui-schema build
pnpm --filter @jse-editor/vue build && pnpm --filter @jse-editor/vue-nuxt build
pnpm --filter @jse-editor/react build && pnpm --filter @jse-editor/react-shadcn build
pnpm docs
# → http://0.0.0.0:4320
```

## 独立构建（静态导出）

一条命令构建依赖包 + Astro `dist/`（适合 CI / Cloudflare Pages）：

```bash
# 仓库根目录
pnpm install
pnpm --filter @jse-editor/docs run build:site
# 产物：apps/docs/dist
```

仅 docs（依赖包已 build 过）：

```bash
pnpm --filter @jse-editor/docs build
pnpm --filter @jse-editor/docs preview
```

## 独立发布（Cloudflare Pages）

本包已带 [`wrangler.jsonc`](./wrangler.jsonc)（`pages_build_output_dir: ./dist`）。

### A. 本地 / CI 用 Wrangler 直推

```bash
# 需已登录：npx wrangler login
pnpm --filter @jse-editor/docs deploy
# 等价：pnpm --filter @jse-editor/docs run build:site && pnpm --filter @jse-editor/docs exec wrangler pages deploy dist --project-name=jse-docs
```

### B. Cloudflare Dashboard 接 Git（推荐生产）

创建 Pages 项目，连本仓库，建议配置：

| 项 | 值 |
| --- | --- |
| Root directory | *(留空 = 仓库根)* |
| Build command | `pnpm install && pnpm --filter @jse-editor/docs run build:site` |
| Build output directory | `apps/docs/dist` |
| Node version | `22`（环境变量 `NODE_VERSION=22`） |

无需把 root 设成 `apps/docs`：文档站依赖 monorepo workspace 包，必须从仓库根安装并先 build `@jse-editor/*`。

### C. 任意静态宿主

`build:site` 产出纯静态文件，也可上传 `apps/docs/dist` 到 GitHub Pages / Netlify / S3 等。Astro `site` 当前为 `https://superalibi.github.io/json-schema-editor`（可按实际域名改 `astro.config.mjs`）。

## 结构

```text
apps/docs/
  wrangler.jsonc                # Cloudflare Pages 输出目录
  scripts/build-site.mjs        # 独立发布用：build workspace → astro build
  scripts/sync-repo-docs.mjs
  scripts/generate-demo-pages.mjs
  scripts/generate-react-demo-pages.mjs
  src/demos/
    vue/                        # Vue 案例页 / 组件 / 主题
    react/                      # React 案例组件
  src/content/docs/
    guides/ · demos/ · demos-react/ · deep/ · about/
  src/components/islands/
    PlaygroundDemoIsland.vue
    PlaygroundReactDemoIsland.tsx
```

改了仓库 `docs/*.md` 后跑一次 `pnpm --filter @jse-editor/docs sync-docs`（`dev` / `build` 会自动 pre 跑）。
