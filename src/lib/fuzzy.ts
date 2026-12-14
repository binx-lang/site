/** Lower case without accents, so "funcoes" finds "funções". */
export function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export interface Match {
  score: number;
  /** Positions in the text that matched (for highlighting). */
  hits: number[];
}

/**
 * Matches `query` against `text`: an exact substring scores best (more at a word start), otherwise
 * the query's letters in order (each word of the query separately), with points for letters next to
 * each other and at word starts. Returns null when it doesn't match.
 */
export function fuzzyMatch(query: string, text: string): Match | null {
  const q = fold(query.trim());
  if (!q) return { score: 0, hits: [] };
  const t = fold(text);
  const sub = t.indexOf(q);
  if (sub >= 0) {
    const atWord = sub === 0 || /[\s\-_/.(]/.test(t[sub - 1]);
    return { score: 1000 - sub + (atWord ? 200 : 0) - t.length * 0.1, hits: range(sub, q.length) };
  }
  let score = 0;
  const hits: number[] = [];
  let from = 0;
  for (const word of q.split(/\s+/)) {
    let prev = -2;
    for (const ch of word) {
      const i = t.indexOf(ch, from);
      if (i < 0) return null;
      score += i === prev + 1 ? 8 : 1;
      if (i === 0 || /[\s\-_/.(]/.test(t[i - 1])) score += 5;
      hits.push(i);
      prev = i;
      from = i + 1;
    }
  }
  return { score: score - t.length * 0.05, hits };
}

function range(start: number, n: number): number[] {
  return Array.from({ length: n }, (_, k) => start + k);
}

/** Splits text into runs of matched and unmatched characters. */
export function highlightRuns(text: string, hits: readonly number[]): { text: string; hit: boolean }[] {
  const set = new Set(hits);
  const runs: { text: string; hit: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const hit = set.has(i);
    const last = runs[runs.length - 1];
    if (last && last.hit === hit) last.text += text[i];
    else runs.push({ text: text[i], hit });
  }
  return runs;
}
