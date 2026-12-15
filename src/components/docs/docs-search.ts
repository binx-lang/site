import { fold } from "@/lib/fuzzy";

export interface SearchChunk {
  href: string;
  title: string;
  pageTitle: string;
  text: string;
}

export interface SearchHit extends SearchChunk {
  snippet: string;
  score: number;
}

/** The words of a query: lower case, split on anything that isn't part of a
 *  word or a file name (so `libc.so.6` stays whole and `./app:` becomes `app`). */
export function queryWords(query: string): string[] {
  return fold(query)
    .split(/[^a-z0-9_.+-]+/)
    .map((w) => w.replace(/^[.+-]+|[.+-]+$/g, ""))
    .filter((w) => w.length > 1);
}

/**
 * Short queries: every word must appear (in the title or the text). Longer
 * ones, like a pasted error message, which carries the user's own file
 * names and numbers: most words must appear. Titles count more.
 */
export function searchDocs(index: SearchChunk[], query: string, limit = 20): SearchHit[] {
  const words = queryWords(query);
  if (!words.length) return [];
  const need = words.length <= 2 ? words.length : Math.ceil(words.length * 0.6);
  const hits: SearchHit[] = [];
  for (const c of index) {
    const title = fold(c.title);
    const text = fold(c.text);
    let score = 0;
    let found = 0;
    let first = -1;
    for (const w of words) {
      const inTitle = title.includes(w);
      const at = text.indexOf(w);
      if (!inTitle && at < 0) continue;
      found++;
      if (first < 0 && at >= 0) first = at;
      score += inTitle ? 10 + (title.startsWith(w) ? 5 : 0) : 2;
    }
    if (found < need) continue;
    score += found === words.length ? 5 : 0;
    if (!c.href.includes("#")) score += 3;
    const from = Math.max(0, Math.max(0, first) - 50);
    const snippet = (from > 0 ? "…" : "") + c.text.slice(from, from + 160).trim() + (c.text.length > from + 160 ? "…" : "");
    hits.push({ ...c, snippet, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
