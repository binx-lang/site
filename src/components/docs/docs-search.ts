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

/** Every word of the query must appear (in the title or the text); titles count more. */
export function searchDocs(index: SearchChunk[], query: string, limit = 20): SearchHit[] {
  const words = fold(query).split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const hits: SearchHit[] = [];
  for (const c of index) {
    const title = fold(c.title);
    const text = fold(c.text);
    let score = 0;
    let ok = true;
    for (const w of words) {
      const inTitle = title.includes(w);
      const at = text.indexOf(w);
      if (!inTitle && at < 0) {
        ok = false;
        break;
      }
      score += inTitle ? 10 + (title.startsWith(w) ? 5 : 0) : 2;
    }
    if (!ok) continue;
    if (!c.href.includes("#")) score += 3;
    const at = Math.max(0, text.indexOf(words[0]));
    const from = Math.max(0, at - 50);
    const snippet = (from > 0 ? "…" : "") + c.text.slice(from, from + 160).trim() + (c.text.length > from + 160 ? "…" : "");
    hits.push({ ...c, snippet, score });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
