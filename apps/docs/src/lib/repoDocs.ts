import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const repoDocsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../docs");

export type RepoDocMeta = {
  /** Path relative to repo `docs/`, e.g. `usage.md` or `adr/0001-….md`. */
  relPath: string;
  title: string;
  html: string;
};

function rewriteHref(href: string): string {
  if (!href || /^(https?:|mailto:|#|\/)/i.test(href)) {
    return href;
  }

  const [pathPart, hashPart] = href.split("#");
  const hash = hashPart ? `#${hashPart}` : "";
  const cleaned = pathPart.replace(/^\.\//, "").replace(/\/$/, "");

  const map: Record<string, string> = {
    "usage.md": "/guide/usage",
    usage: "/guide/usage",
    "architecture.md": "/guide/architecture",
    architecture: "/guide/architecture",
    "README.md": "/guide",
    README: "/guide",
    "jsonjoy-builder-gap.md": "/guide/jsonjoy-builder-gap",
    "jsonjoy-builder-gap": "/guide/jsonjoy-builder-gap",
    adr: "/adr",
    specs: "/specs",
  };

  if (map[cleaned]) {
    return `${map[cleaned]}${hash}`;
  }

  const adr = cleaned.match(/^adr\/(.+?)(?:\.md)?$/);
  if (adr) {
    return `/adr/${adr[1]}${hash}`;
  }

  const spec = cleaned.match(/^specs\/(.+?)(?:\.md)?$/);
  if (spec) {
    return `/specs/${spec[1]}${hash}`;
  }

  if (cleaned.endsWith(".md")) {
    return `/guide/${cleaned.replace(/\.md$/, "")}${hash}`;
  }

  return href;
}

marked.use({
  renderer: {
    link({ href, title, text }) {
      const next = rewriteHref(href ?? "");
      const titleAttr = title ? ` title="${title}"` : "";
      return `<a href="${next}"${titleAttr}>${text}</a>`;
    },
  },
});

function extractTitle(markdown: string, fallback: string): string {
  const heading = markdown.match(/^#\s+(.+)$/m);
  return heading?.[1]?.trim() || fallback;
}

export async function renderRepoDoc(relPath: string): Promise<RepoDocMeta> {
  const abs = path.join(repoDocsRoot, relPath);
  const markdown = await fs.readFile(abs, "utf8");
  const title = extractTitle(markdown, relPath);
  const html = await marked.parse(markdown);
  return { relPath, title, html };
}

export async function listRepoDocs(
  subdir: "" | "adr" | "specs",
): Promise<Array<{ relPath: string; slug: string; title: string }>> {
  const dir = subdir ? path.join(repoDocsRoot, subdir) : repoDocsRoot;
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => e.name)
    .sort();

  const out: Array<{ relPath: string; slug: string; title: string }> = [];
  for (const name of files) {
    const relPath = subdir ? `${subdir}/${name}` : name;
    const markdown = await fs.readFile(path.join(dir, name), "utf8");
    out.push({
      relPath,
      slug: name.replace(/\.md$/, ""),
      title: extractTitle(markdown, name),
    });
  }
  return out;
}
