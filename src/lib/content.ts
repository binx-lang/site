import "server-only";

import GithubSlugger from "github-slugger";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";

/**
 * The site's content comes from the BinX repository: the guides in `docs/` (the same files you
 * read on GitHub), CHANGELOG.md, IDEAS.md and SECURITY.md at its root, and the examples.
 * `scripts/sync-content.mjs` copies them into `content/` before every `npm run dev` and
 * `npm run build` when `../binx` is checked out next to this repository; hosts that clone only
 * this repository (Vercel) build from the committed copy.
 */
export const REPO = path.join(process.cwd(), "content");

export interface DocEntry {
  slug: string;
  file: string;
  group: string;
}

/** Sidebar order. */
export const DOCS: DocEntry[] = [
  { slug: "introduction", file: "docs/README.md", group: "Start here" },
  { slug: "getting-started", file: "docs/getting-started.md", group: "Start here" },
  { slug: "from-php", file: "docs/from-php.md", group: "Start here" },
  { slug: "use-cases", file: "docs/use-cases.md", group: "Start here" },
  { slug: "language", file: "docs/language.md", group: "Language" },
  { slug: "generics-and-interfaces", file: "docs/generics-and-interfaces.md", group: "Language" },
  { slug: "attributes", file: "docs/attributes.md", group: "Language" },
  { slug: "stdlib", file: "docs/stdlib.md", group: "Language" },
  { slug: "web", file: "docs/web.md", group: "Language" },
  { slug: "databases", file: "docs/databases.md", group: "Language" },
  { slug: "sqlite", file: "docs/sqlite.md", group: "Language" },
  { slug: "http-client", file: "docs/http-client.md", group: "Language" },
  { slug: "concurrency", file: "docs/concurrency.md", group: "Language" },
  { slug: "testing", file: "docs/testing.md", group: "Using BinX" },
  { slug: "network-faults", file: "docs/network-faults.md", group: "Using BinX" },
  { slug: "sandbox", file: "docs/sandbox.md", group: "Using BinX" },
  { slug: "speed", file: "docs/speed.md", group: "Using BinX" },
  { slug: "errors", file: "docs/errors.md", group: "Using BinX" },
  { slug: "packages", file: "docs/packages.md", group: "Using BinX" },
  { slug: "c-libraries", file: "docs/c-libraries.md", group: "Using BinX" },
  { slug: "protobuf", file: "docs/protobuf.md", group: "Using BinX" },
  { slug: "cli", file: "docs/cli.md", group: "Using BinX" },
  { slug: "settings", file: "docs/settings.md", group: "Using BinX" },
  { slug: "editors", file: "docs/editors.md", group: "Using BinX" },
  { slug: "deploying", file: "docs/deploying.md", group: "Using BinX" },
  { slug: "server-limits", file: "docs/server-limits.md", group: "Using BinX" },
  { slug: "security-guide", file: "docs/security-guide.md", group: "Using BinX" },
  { slug: "stuck-work", file: "docs/stuck-work.md", group: "Using BinX" },
  { slug: "security", file: "docs/security.md", group: "Using BinX" },
  { slug: "critical-systems", file: "docs/critical-systems.md", group: "Using BinX" },
  { slug: "critical-mode", file: "docs/critical-mode.md", group: "Using BinX" },
  { slug: "stability", file: "docs/stability.md", group: "Using BinX" },
  { slug: "memory", file: "docs/memory.md", group: "Language" },
  { slug: "ai-assistants", file: "docs/ai-assistants.md", group: "Using BinX" },
  { slug: "spec", file: "docs/spec.md", group: "Specification" },
  { slug: "spec-grammar", file: "docs/spec-grammar.md", group: "Specification" },
  { slug: "spec-semantics", file: "docs/spec-semantics.md", group: "Specification" },
  { slug: "contributing", file: "CONTRIBUTING.md", group: "Contributing" },
  { slug: "development", file: "docs/development.md", group: "Contributing" },
];

/** Where a repository file is shown on the site (for links between markdown files). */
export function siteHref(repoFile: string): string | null {
  const norm = repoFile.replace(/^\.\//, "");
  const doc = DOCS.find((d) => d.file === norm);
  if (doc) return `/docs/${doc.slug}`;
  const pages: Record<string, string> = {
    "docs/roadmap.md": "/roadmap",
    "CHANGELOG.md": "/changelog",
    "IDEAS.md": "/ideas",
    "SECURITY.md": "/security",
    "README.md": "/",
  };
  return pages[norm] ?? null;
}

export interface Heading {
  depth: number;
  id: string;
  text: string;
}

export interface Section {
  anchor: string | null;
  title: string;
  text: string;
}

export interface MarkdownDoc {
  file: string;
  title: string;
  summary: string;
  body: string;
  headings: Heading[];
  sections: Section[];
  words: number;
}

/**
 * The changelog's heading ids carry their release, so a heading repeated under
 * every release ("Website and tooling") never repeats an id and the URL names
 * the release: "## 0.1.0 ..." is #0.1.0, its "### Tools" #0.1.0-tools. Ids
 * start over per release; a heading twice in one release gets -1 as usual.
 */
export function versionedIds(headings: { depth: number; text: string }[]): string[] {
  let version = "";
  let slugger = new GithubSlugger();
  return headings.map((h) => {
    const release = h.depth === 2 ? /^v?(\d+\.\d+\.\d+)/.exec(h.text) : null;
    if (release) {
      version = release[1];
      slugger = new GithubSlugger();
      return version;
    }
    const slug = slugger.slug(h.text);
    return version ? `${version}-${slug}` : slug;
  });
}

/** Markdown without code fences (for headings, search text and word counts). */
function prose(md: string): string[] {
  const out: string[] = [];
  let fence = false;
  for (const line of md.split("\n")) {
    if (/^\s*```/.test(line)) {
      fence = !fence;
      continue;
    }
    if (!fence) out.push(line);
  }
  return out;
}

/** Plain text of a markdown fragment: no links, emphasis or table pipes. */
export function plain(md: string): string {
  return md
    .replace(/`([^`]*)`/g, "$1")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, "$1")
    .replace(/^\s*[|>-]+\s?/gm, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const readMarkdown = cache(async (file: string): Promise<MarkdownDoc> => {
  const raw = await readFile(path.join(REPO, file), "utf8");
  const lines = raw.split("\n");
  const titleLine = lines.findIndex((l) => /^# /.test(l));
  const title = titleLine >= 0 ? lines[titleLine].slice(2).trim() : file;
  const body = titleLine >= 0 ? [...lines.slice(0, titleLine), ...lines.slice(titleLine + 1)].join("\n") : raw;

  // Headings, with the same ids rehype-slug gives them (both use github-slugger).
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  const sections: Section[] = [{ anchor: null, title, text: "" }];
  for (const line of prose(body)) {
    const m = /^(#{2,4})\s+(.*)$/.exec(line);
    if (m) {
      const text = plain(m[2]);
      const id = slugger.slug(text);
      headings.push({ depth: m[1].length, id, text });
      sections.push({ anchor: id, title: text, text: "" });
    } else {
      sections[sections.length - 1].text += ` ${line}`;
    }
  }
  if (file === "CHANGELOG.md") {
    versionedIds(headings).forEach((id, i) => {
      headings[i].id = id;
      sections[i + 1].anchor = id;
    });
  }
  for (const s of sections) s.text = plain(s.text);
  const firstPara = prose(body)
    .join("\n")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith("#") && !p.startsWith("|") && !p.startsWith("-"));
  const words = prose(raw).join(" ").split(/\s+/).filter(Boolean).length;
  return { file, title, summary: plain(firstPara ?? ""), body, headings, sections, words };
});

export async function docs() {
  return Promise.all(DOCS.map(async (d) => ({ ...d, doc: await readMarkdown(d.file) })));
}

export async function docBySlug(slug: string) {
  const entry = DOCS.find((d) => d.slug === slug);
  return entry ? { ...entry, doc: await readMarkdown(entry.file) } : null;
}

export interface SearchChunk {
  href: string;
  title: string;
  pageTitle: string;
  text: string;
}

/** Every section of every guide, for the docs search and the command palette. */
export async function searchIndex(): Promise<SearchChunk[]> {
  const all = await docs();
  return all.flatMap(({ slug, doc }) =>
    doc.sections.map((s) => ({
      href: `/docs/${slug}${s.anchor ? `#${s.anchor}` : ""}`,
      title: s.title,
      pageTitle: doc.title,
      text: s.text,
    })),
  );
}
