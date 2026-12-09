/**
 * Emit Starlight MDX pages that embed playground Vue islands.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../src/content/docs/demos");

const demos = [
  ["schema", "Schema Editor", "默认数据 Schema 编辑器（推断 / 校验）。", 1],
  ["key-input", "keyInput", "自定义 keyInput（DictKeySelect）。", 2],
  ["title-input", "titleInput", "自定义 titleInput（CatalogTitleInput）。", 3],
  ["type-selector", "typeSelector", "自定义 typeSelector（PillTypeSelector）。", 4],
  ["required-toggle", "requiredToggle", "自定义 requiredToggle。", 5],
  ["delete-button", "deleteButton", "自定义 deleteButton。", 6],
  ["expand-symbol", "expandSymbol", "自定义 expandSymbol。", 7],
  ["property-label", "label", "自定义 label 父槽位。", 8],
  ["enum-panel", "enum typePanel", "自定义 enum typePanel + 批量导入。", 9],
  ["type-panel", "typePanel", "自定义 string typePanel。", 10],
  ["object-panel", "object typePanel", "自定义 object typePanel。", 11],
  ["array-panel", "array typePanel", "自定义 array typePanel。", 12],
  ["string-formats", "stringFormats", "stringFormats 选项。", 13],
  ["property-hooks", "property hooks", "属性树 hooks / expand。", 14],
  ["preview", "Live preview", "表单预览 + Ajv 校验。", 15],
];

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  for (const [id, title, description, order] of demos) {
    const body = `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
sidebar:
  order: ${order}
---

import PlaygroundDemoIsland from "../../../components/islands/PlaygroundDemoIsland.vue";

源页面 \`apps/playground/src/pages/${id}.vue\`。

<PlaygroundDemoIsland client:only="vue" demo="${id}">
  <p slot="fallback">正在加载 Vue island…</p>
</PlaygroundDemoIsland>
`;
    await fs.writeFile(path.join(outDir, `${id}.mdx`), body, "utf8");
  }
  console.log(`Generated ${demos.length} demo MDX pages`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
