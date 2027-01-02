import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { test } from "node:test";

// The site's files import each other without ".ts"; node wants it.
registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
});
const { articles, dayText, feed, readArticle } = await import("./blog");

const SITE = "https://binx-lang.org";

test("an article is its day, its address, a title, a sentence and the text", () => {
  const a = readArticle("2027-01-05-small-news.md", "# Small & new\n\nA sentence.\n\nThe text.\n\nMore.\n");
  assert.deepEqual([a.slug, a.day, a.title, a.summary, a.minutes], ["small-news", "2027-01-05", "Small & new", "A sentence.", 1]);
  assert.equal(a.body, "The text.\n\nMore.\n");
  assert.equal(dayText(a.day), "January 5, 2027");
  const xml = feed([a], SITE);
  assert.ok(xml.includes("<title>Small &amp; new</title>") && xml.includes(`<link>${SITE}/blog/small-news</link>`));
  assert.ok(xml.includes("<pubDate>Tue, 05 Jan 2027 12:00:00 GMT</pubDate>"));
});

test("a file that isn't one says what's wrong", () => {
  assert.throws(() => readArticle("news.md", "# A\n\nB.\n\nC\n"), /the name has to be like/);
  assert.throws(() => readArticle("2027-13-41-news.md", "# A\n\nB.\n\nC\n"), /the name has to be like/);
  assert.throws(() => readArticle("2027-01-05-news.md", "No title\n"), /begins with/);
});

test("every article in blog/ can be read, drafts too, and no two have one address", async () => {
  for (const f of readdirSync("blog").filter((x) => x !== "README.md")) readArticle(f.replace(/^_/, ""), readFileSync(`blog/${f}`, "utf8"));
  const all = await articles();
  assert.equal(new Set(all.map((a) => a.slug)).size, all.length);
  assert.deepEqual(all.map((a) => a.day), all.map((a) => a.day).sort().reverse());
});
