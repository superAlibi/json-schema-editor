#!/usr/bin/env node
/**
 * Rewrite relative `*.ts` import/export specifiers to `*.js` under dist/.
 * Needed after mkdist/unbuild when source uses TypeScript extension imports.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.argv[2] ?? "dist";
const fileRe = /\.(?:js|mjs|cjs|vue|ts|mts|cts|d\.ts)$/;
const specRe =
  /((?:from|import)\s*\(?\s*["'])(\.\.?\/[^"']+)\.ts(["'])/g;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(path);
      continue;
    }
    if (!fileRe.test(entry.name)) continue;
    const source = await readFile(path, "utf8");
    const next = source.replace(specRe, "$1$2.js$3");
    if (next !== source) {
      await writeFile(path, next);
    }
  }
}

await walk(root);
