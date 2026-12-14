import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(rootDir, "../..");

export default defineConfig({
  site: "https://superalibi.github.io/json-schema-editor",
  output: "static",
  integrations: [
    starlight({
      title: "json-schema-editor",
      description: "可扩展 JSON Schema 编辑器文档（Astro Starlight + Vue/React islands）",
      // Monolingual Chinese UI chrome — not full content i18n.
      defaultLocale: "root",
      locales: {
        root: { label: "简体中文", lang: "zh-CN" },
      },
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/superAlibi/json-schema-editor",
        },
      ],
      sidebar: [
        {
          label: "开始",
          items: [
            { label: "简介", link: "/" },
            { label: "Vue", slug: "guides/vue" },
            { label: "React", slug: "guides/react" },
            { label: "使用指南", slug: "guides/usage" },
          ],
        },
        {
          label: "自定义组件",
          items: [
            { label: "扩展点概览", slug: "guides/custom-components" },
            {
              label: "Vue 示例",
              autogenerate: { directory: "demos" },
            },
            {
              label: "React 示例",
              autogenerate: { directory: "demos-react" },
            },
          ],
        },
        {
          label: "深入",
          items: [
            { label: "架构", slug: "deep/architecture" },
            {
              label: "ADR",
              autogenerate: { directory: "deep/adr" },
            },
            {
              label: "Specs",
              autogenerate: { directory: "deep/specs" },
            },
            { label: "对标缺口", slug: "deep/jsonjoy-builder-gap" },
            { label: "发布与版本", slug: "deep/publishing" },
          ],
        },
        {
          label: "关于",
          items: [{ label: "致谢", slug: "about/acknowledgements" }],
        },
      ],
      components: {
        Footer: "./src/components/SiteFooter.astro",
      },
      customCss: ["./src/styles/global.css"],
    }),
    vue({ appEntrypoint: "/src/vue-app.ts" }),
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@vue-demos": path.resolve(rootDir, "src/demos/vue"),
        "@react-demos": path.resolve(rootDir, "src/demos/react"),
        "@repo-docs": path.resolve(repoRoot, "docs"),
      },
    },
    server: {
      fs: {
        allow: [repoRoot],
      },
    },
    // Pre-bundle island deps so cold `astro dev` does not 504 mid-hydration.
    optimizeDeps: {
      include: [
        "vue",
        "react",
        "react-dom",
        "react/jsx-runtime",
        "zod",
        "clsx",
        "tailwind-merge",
        "ajv",
        "ajv-formats",
        "lucide-vue-next",
        "lucide-react",
        "@codemirror/view",
        "@codemirror/state",
        "@codemirror/lang-json",
        "@codemirror/commands",
        "@codemirror/language",
        "@codemirror/theme-one-dark",
      ],
    },
  },
});
