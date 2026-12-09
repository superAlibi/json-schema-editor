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
  "@jse/core",
  "@jse/ui-schema",
  "@jse/vue",
  "@jse/vue-shadcn",
  "@jse/vue-nuxtui",
  "@jse/react",
];

for (const name of filters) {
  run("pnpm", ["--filter", name, "build"]);
}

run("pnpm", ["--filter", "@jse/docs", "build"], repoRoot);
console.log("\nStatic site ready: apps/docs/dist");
