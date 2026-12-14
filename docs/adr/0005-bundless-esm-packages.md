# ADR-0005: Bundless ESM-only package output

## Status

Accepted

## Context

可发布包此前用 Vite lib mode 打成单入口 `dist/index.js`。这不利于：

1. 现代工具链（Vite / Rolldown / esbuild / oxc）做按需解析与 tree-shaking；
2. 源码级路径与产物路径对齐，便于调试与 deep import（若日后开放）；
3. 与「只支持 ESM、不要 CJS/UMD 双格式」的发包偏好一致。

## Decision

1. **可发布包产物为 bundless ESM**：按源文件 emit（`tsc` 或 `unbuild`/`mkdist`），**不**打单文件大 bundle。
2. **仅 ESM**：`package.json` 设 `"type": "module"`；`exports` 只暴露 `import` / `types`（及 CSS 子路径）。**不**产出 CJS / UMD，除非出现硬阻塞并另开 ADR。
3. **工具选择**：
   - 纯 TS（`@jse-editor/core`、`@jse-editor/ui-schema`）与 React（`@jse-editor/react`）：`tsc` emit（`rewriteRelativeImportExtensions`），样式按目录复制。
   - 含 `.vue` SFC 的包（`@jse-editor/vue-nuxt`）：`unbuild` + `mkdist` 按文件 emit（`.vue` 保留给消费方 Vite/Rolldown 编译；`.ts` → ESM `.js`；CSS 原样复制），再用脚本把相对导入的 `.ts` 扩展名改写为 `.js`。
   - 纯 TS 框架包（`@jse-editor/vue`）：同上 mkdist，无 SFC。
   - React 包（`@jse-editor/react`、`@jse-editor/react-shadcn`）：`tsc` emit ESM + `.d.ts`（`react-shadcn` 另复制 `styles/`）。
4. **类型**：`exports["."].types` 指向对应 `.d.ts`；保持与源码同构的目录结构。

## Consequences

- 消费方需 ESM 解析（现代 bundler / Node `"type": "module"`）；不再承诺 `require()`。
- Playground / docs 等 app 继续经 `exports` 解析；CSS 子路径（如 `./styles.css`）指向 dist 内对应文件，而非打包后的单 CSS blob（若路径调整须同步文档）。
- 包体积与模块图更接近源码；发布物文件数增加。

## Related

- [architecture.md](../architecture.md)
- [usage.md](../usage.md)
