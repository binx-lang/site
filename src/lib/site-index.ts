import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { readMarkdown, searchIndex, type SearchChunk } from "@/lib/content";

/** Site pages made from a markdown file, searched section by section. */
const MARKDOWN_PAGES: { href: string; file: string }[] = [
  { href: "/faq", file: "docs/faq.md" },
  { href: "/roadmap", file: "docs/roadmap.md" },
  { href: "/changelog", file: "CHANGELOG.md" },
  { href: "/ideas", file: "IDEAS.md" },
  { href: "/security", file: "SECURITY.md" },
];

/** Site pages written as JSX: their text is read from the source. */
const JSX_PAGES: { href: string; file: string; title: string }[] = [
  { href: "/", file: "src/app/page.tsx", title: "Home" },
  { href: "/about", file: "src/app/about/page.tsx", title: "About" },
  { href: "/science", file: "src/app/science/page.tsx", title: "Science" },
  { href: "/packages", file: "src/app/packages/page.tsx", title: "Packages" },
  {
    href: "/playground",
    file: "src/app/playground/page.tsx",
    title: "Playground",
  },
];

/** The text a JSX page shows: what's between tags, and string props like
 *  `title="..."`, without code, class names or comments. */
function jsxText(src: string): string {
  const body = src.slice(src.search(/export default/));
  const texts: string[] = [];
  for (const m of body.matchAll(/>([^<>{}]+)</g)) texts.push(m[1]);
  for (const m of body.matchAll(
    /\b(?:title|description|detail|label|text|answer|question)\s*[:=]\s*"([^"]{3,})"/g,
  ))
    texts.push(m[1]);
  return texts
    .join(" ")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** A JSX page split at its `<h2>`s: one chunk per heading. */
async function jsxChunks(
  page: (typeof JSX_PAGES)[number],
): Promise<SearchChunk[]> {
  const src = await readFile(path.join(process.cwd(), page.file), "utf8");
  const parts = src.split(/(?=<h2\b)/);
  const out: SearchChunk[] = [];
  parts.forEach((part, i) => {
    const h = i === 0 ? null : part.match(/^<h2\b([^>]*)>([\s\S]*?)<\/h2>/);
    const id = h?.[1].match(/\bid="([^"]+)"/)?.[1];
    const title = h
      ? jsxText(`export default >${h[2].replace(/<[^>]+>/g, "")}<`) ||
        page.title
      : page.title;
    const text = jsxText(i === 0 ? part : `export default ${part}`);
    // Leftovers like a lone "(" or a button's label aren't worth a result.
    if (text.length < 40) return;
    out.push({
      href: id ? `${page.href}#${id}` : page.href,
      title,
      pageTitle: page.title,
      text,
    });
  });
  // Parts with no anchor of their own (headings drawn from a list) join the
  // page's own entry, so each link appears once.
  const page0 = out.filter((c) => c.href === page.href);
  const rest = out.filter((c) => c.href !== page.href);
  if (!page0.length) return rest;
  return [{ ...page0[0], title: page.title, text: page0.map((c) => c.text).join(" ") }, ...rest];
}

/** Everything the site says: the docs, then every other page. */
export async function siteIndex(): Promise<SearchChunk[]> {
  const md = await Promise.all(
    MARKDOWN_PAGES.map(async ({ href, file }) => {
      const doc = await readMarkdown(file);
      return doc.sections.map((s) => ({
        href: `${href}${s.anchor ? `#${s.anchor}` : ""}`,
        title: s.title,
        pageTitle: doc.title,
        text: s.text,
      }));
    }),
  );
  const jsx = await Promise.all(JSX_PAGES.map(jsxChunks));
  return [...(await searchIndex()), ...md.flat(), ...jsx.flat()];
}
