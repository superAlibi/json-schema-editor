import path from "node:path";
import { fileURLToPath } from "node:url";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(rootDir, "../..");

export default defineConfig({
  // Static docs site; Vue islands hydrate on the client.
  output: "static",
  integrations: [vue({ appEntrypoint: "/src/vue-app.ts" })],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@playground": path.resolve(repoRoot, "apps/playground/src"),
        "@repo-docs": path.resolve(repoRoot, "docs"),
      },
    },
    server: {
      fs: {
        allow: [repoRoot],
      },
    },
  },
});
