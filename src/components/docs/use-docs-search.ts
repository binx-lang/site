"use client";

import { create, insertMultiple, search, type Orama } from "@orama/orama";
import { useEffect, useState } from "react";

import {
  queryWords,
  searchDocs,
  snippetFor,
  type SearchChunk,
  type SearchHit,
} from "@/components/docs/docs-search";

const schema = {
  href: "string",
  title: "string",
  pageTitle: "string",
  text: "string",
} as const;

interface Loaded {
  chunks: SearchChunk[];
  db: Orama<typeof schema>;
}

let loading: Promise<Loaded> | null = null;

/** Other languages' words for what BinX calls something else. */
const SYNONYMS: Record<string, string[]> = {
  lambda: ["closure"],
  lambdas: ["closure"],
  anonymous: ["closure"],
  arrow: ["closure"],
  callback: ["closure", "function"],
  timezone: ["time", "zone"],
  timezones: ["time", "zone"],
  datetime: ["time"],
  carbon: ["time"],
  null: ["none"],
  nil: ["none"],
  exception: ["error", "catch"],
  exceptions: ["error", "catch"],
  throw: ["error", "fail"],
  try: ["catch"],
  array: ["list"],
  arrays: ["list"],
  dictionary: ["map"],
  hashmap: ["map"],
  dict: ["map"],
  class: ["type"],
  classes: ["type"],
  struct: ["type"],
  interface: ["type"],
  thread: ["process"],
  threads: ["process"],
  goroutine: ["process"],
  goroutines: ["process"],
  async: ["process", "spawn"],
  foreach: ["for"],
  composer: ["package"],
  npm: ["package"],
  dependency: ["package"],
  dependencies: ["package"],
  unsafe: ["unchecked"],
};

/** The docs' index: fetched the first time someone searches, then kept. */
function load(): Promise<Loaded> {
  loading ??= (async () => {
    const res = await fetch("/search-index.json");
    if (!res.ok) throw new Error(`search index: ${res.status}`);
    const chunks: SearchChunk[] = await res.json();
    const db = create({
      schema,
      components: { tokenizer: { stemming: true, language: "english" } },
    });
    await insertMultiple(db, chunks);
    return { chunks, db };
  })().catch((e) => {
    loading = null;
    throw e;
  });
  return loading;
}

/**
 * Exact matches first (a word, a function name like `time.zone`, or a
 * pasted error message), then what only a search engine finds: words with
 * a typo ("closurs"), other forms of a word ("formatting" for "format"),
 * ranked by how relevant each section is (BM25).
 */
async function find(
  query: string,
  scope: Scope = "docs",
  limit = 20,
): Promise<SearchHit[]> {
  const loaded = await load();
  const { db } = loaded;
  const inScope = (href: string) =>
    scope === "site" || href.startsWith("/docs");
  const chunks =
    scope === "site"
      ? loaded.chunks
      : loaded.chunks.filter((c) => inScope(c.href));
  const words = queryWords(query);
  // Exact matches for the words as typed, then for what BinX calls them
  // ("timezone" -> "time zone", "lambda" -> "closure").
  const exact = searchDocs(chunks, query, limit);
  if (words.some((w) => synonyms(w).length)) {
    const renamed = words.map((w) => synonyms(w).join(" ") || w).join(" ");
    const have = new Set(exact.map((h) => h.href));
    exact.push(
      ...searchDocs(chunks, renamed, limit).filter((h) => !have.has(h.href)),
    );
  }
  // Enough exact matches: a search engine's guesses would only add noise.
  if (!words.length || exact.length >= 5) return exact;
  const extra = words.flatMap(synonyms);
  const res = await search(db, {
    term: [...words, ...extra].join(" "),
    properties: ["title", "pageTitle", "text"],
    boost: { title: 3, pageTitle: 1.5 },
    tolerance: 1,
    // A long query (often a pasted error) needs only most of its words.
    threshold: words.length <= 2 && !extra.length ? 0 : 1,
    limit: limit * 2,
  });
  const seen = new Set(exact.map((h) => h.href));
  const more: SearchHit[] = [];
  // Far weaker matches than the best one are mostly near-misses ("closed"
  // for "closure"): left out.
  const best = res.hits[0]?.score ?? 0;
  for (const r of res.hits) {
    if (r.score < best * 0.4) break;
    const c = r.document as SearchChunk;
    if (seen.has(c.href) || !inScope(c.href)) continue;
    seen.add(c.href);
    more.push({ ...c, snippet: snippetFor(c.text, words), score: r.score });
  }
  return [...exact, ...more].slice(0, limit);
}

/** The words to mark in results: what was typed, plus what BinX calls
 *  it ("lambda" also marks "closure"). */
export function markWords(query: string): string[] {
  const words = queryWords(query);
  return [...words, ...words.flatMap(synonyms)];
}

/** The docs sidebar searches the docs; the command palette, the whole site. */
export type Scope = "docs" | "site";

export function useDocsSearch(
  query: string,
  scope: Scope = "docs",
): { hits: SearchHit[]; ready: boolean } {
  const [state, setState] = useState<{ query: string; hits: SearchHit[] }>({
    query: "",
    hits: [],
  });
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    let live = true;
    find(q, scope).then(
      (hits) => live && setState({ query: q, hits }),
      () => live && setState({ query: q, hits: [] }),
    );
    return () => {
      live = false;
    };
  }, [query, scope]);
  const q = query.trim();
  return {
    hits: state.query === q ? state.hits : [],
    ready: state.query === q,
  };
}

/** What another language's word is called in BinX, allowing one typo
 *  ("lamba" for "lambda") in words of four letters or more. */
function synonyms(word: string): string[] {
  if (SYNONYMS[word]) return SYNONYMS[word];
  if (word.length < 4) return [];
  for (const [key, to] of Object.entries(SYNONYMS)) {
    if (Math.abs(key.length - word.length) <= 1 && oneEdit(key, word))
      return to;
  }
  return [];
}

/** Whether `a` and `b` differ by at most one letter added, removed or changed. */
function oneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < b.length) [a, b] = [b, a];
  let i = 0;
  while (i < b.length && a[i] === b[i]) i++;
  return a.length === b.length
    ? a.slice(i + 1) === b.slice(i + 1)
    : a.slice(i + 1) === b.slice(i);
}
