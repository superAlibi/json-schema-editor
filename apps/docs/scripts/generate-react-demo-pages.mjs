/**
 * Emit Starlight MDX pages that embed @jse/react playground islands (full-width splash).
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../src/content/docs/demos-react");

const demos = [
  ["schema", "React Schema Editor", "默认 @jse/react JsonSchemaEditor（无自定义插槽）。", 1],
  [
    "string-format",
    "React stringFormat",
    "自定义 stringFormat renderer（PillStringFormat，对齐 playground-react）。",
    2,
  ],
];

async function main() {
  await fs.mkdir(outDir, { recursive: true });

  const index = `---
title: React 示例
description: "@jse/react playground 以 React islands 嵌入文档站"
sidebar:
  order: 0
---

import { LinkCard, CardGrid } from "@astrojs/starlight/components";

每个示例对应 \`apps/playground-react\` 的最小宿主写法，在本站用 \`client:only="react"\` 水合；页面为 **splash 全宽**（无侧栏 / TOC）。

<CardGrid>
  <LinkCard title="Schema Editor" href="/demos-react/schema/" description="默认 React 编辑器" />
  <LinkCard title="stringFormat" href="/demos-react/string-format/" description="自定义 stringFormat 槽位" />
</CardGrid>
`;
  await fs.writeFile(path.join(outDir, "index.mdx"), index, "utf8");

  for (const [id, title, description, order] of demos) {
    const body = `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(description)}
template: splash
tableOfContents: false
prev: false
next: false
sidebar:
  order: ${order}
---

import PlaygroundReactDemoIsland from "../../../components/islands/PlaygroundReactDemoIsland.tsx";

{/* not-content: opt out of Starlight markdown margins / svg display:block */}
<div class="jse-demo-page not-content">
  <p class="jse-demo-toolbar">
    <a href="/demos-react/">← React 示例</a>
    <span class="jse-demo-toolbar__meta">
      playground-react <code>/${id}</code> · 全宽演示（无侧栏 / TOC）
    </span>
  </p>

  <PlaygroundReactDemoIsland client:only="react" demo="${id}">
    <p slot="fallback">正在加载 React island…</p>
  </PlaygroundReactDemoIsland>
</div>
`;
    await fs.writeFile(path.join(outDir, `${id}.mdx`), body, "utf8");
  }

  console.log(`Generated ${demos.length} React demo MDX pages`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
