/**
 * Independent docs site build for Cloudflare Pages / static hosting.
 * Builds required workspace packages, then Astro static output → dist/.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const docsApp = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(docsApp, "../..");

function run(command, args, cwd = repoRoot) {
  console.log(`\n> ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: false });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const filters = [
  "@jse-editor/core",
  "@jse-editor/ui-schema",
  "@jse-editor/vue",
  "@jse-editor/vue-nuxt",
  "@jse-editor/react",
  "@jse-editor/react-shadcn",
];

for (const name of filters) {
  run("pnpm", ["--filter", name, "build"]);
}

run("pnpm", ["--filter", "@jse-editor/docs", "build"], repoRoot);
console.log("\nStatic site ready: apps/docs/dist");
