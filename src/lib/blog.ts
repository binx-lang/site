import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/*
  The blog's articles: one file each in blog/, named by its day and its address,
  `2027-01-01-binx-is-here.md`. The first line is the title (`# ...`), the next
  paragraph says in a sentence what it's about, and the rest is the article.
  A name that begins with an underscore is a draft: nobody sees it online.
*/

const FOLDER = path.join(process.cwd(), "blog");

export type Article = { slug: string; day: string; title: string; summary: string; body: string; minutes: number };

/** An article from its file, or an error that says what's wrong with the file. */
export function readArticle(file: string, text: string): Article {
  const name = /^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/.exec(file);
  if (!name || Number.isNaN(Date.parse(name[1]))) throw new Error(`blog/${file}: the name has to be like 2027-01-01-binx-is-here.md`);
  const parts = /^# (.+)\n\n(.+)\n\n([^]+)$/.exec(text.replaceAll("\r\n", "\n"));
  if (!parts) throw new Error(`blog/${file}: begins with "# The title", an empty line, a sentence that says what it's about, and an empty line`);
  const [, title, summary, body] = parts;
  return { slug: name[2], day: name[1], title, summary, body, minutes: Math.max(1, Math.round(body.split(/\s+/).length / 230)) };
}

/** Every article, the newest first. */
export async function articles(): Promise<Article[]> {
  const files = (await readdir(FOLDER)).filter((f) => f.endsWith(".md") && !f.startsWith("_") && f !== "README.md");
  const all = await Promise.all(files.map(async (f) => readArticle(f, await readFile(path.join(FOLDER, f), "utf8"))));
  return all.sort((a, b) => (a.day === b.day ? a.slug.localeCompare(b.slug) : b.day.localeCompare(a.day)));
}

/** `2027-01-01` as "January 1, 2027". */
export const dayText = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** The feed that news readers follow (RSS). */
export function feed(all: Article[], site: string): string {
  const items = all.map(
    (a) => `    <item>
      <title>${escape(a.title)}</title>
      <link>${site}/blog/${a.slug}</link>
      <guid>${site}/blog/${a.slug}</guid>
      <pubDate>${new Date(`${a.day}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${escape(a.summary)}</description>
    </item>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>BinX</title>
    <link>${site}/blog</link>
    <description>News and articles about the BinX language.</description>
    <language>en</language>
${items.join("\n")}
  </channel>
</rss>
`;
}
