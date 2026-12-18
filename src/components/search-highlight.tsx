import { Fragment } from "react";

import { fold } from "@/lib/fuzzy";

/**
 * `text` with the searched words marked. A word matches where the text has
 * its start ("closur" marks "closures" and "closure"), and the mark runs to
 * the end of the word in the text, so other forms of a word light up too.
 */
export function SearchHighlight({
  text,
  words,
}: {
  text: string;
  words: readonly string[];
}) {
  const t = fold(text);
  const marked = new Array<boolean>(text.length).fill(false);
  for (const w of words) {
    const stem = w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w;
    if (stem.length < 2) continue;
    for (let at = t.indexOf(stem); at >= 0; at = t.indexOf(stem, at + 1)) {
      // Only at the start of a word: "cat" shouldn't mark "location".
      if (at > 0 && /[\p{L}\p{N}_]/u.test(t[at - 1])) continue;
      let end = at + stem.length;
      while (end < t.length && /[\p{L}\p{N}_]/u.test(t[end])) end++;
      for (let i = at; i < end; i++) marked[i] = true;
    }
  }
  const runs: { text: string; hit: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = runs[runs.length - 1];
    if (last && last.hit === marked[i]) last.text += text[i];
    else runs.push({ text: text[i], hit: marked[i] });
  }
  return (
    <>
      {runs.map((r, k) =>
        r.hit ? (
          <mark key={k} className="text-brand bg-transparent font-semibold">
            {r.text}
          </mark>
        ) : (
          <Fragment key={k}>{r.text}</Fragment>
        ),
      )}
    </>
  );
}
