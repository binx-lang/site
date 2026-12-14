import { readFile } from "node:fs/promises";
import path from "node:path";

import { Info } from "lucide-react";
import type { Metadata } from "next";

import { Playground, type PlaygroundExample } from "@/components/playground/playground";
import { REPO } from "@/lib/content";
import { EXAMPLES } from "@/lib/examples";

export const metadata: Metadata = {
  title: "Playground",
  description: "Write, check and run BinX in your browser. Nothing to install.",
};

/** The examples' source, read from the compiler repository (test markers removed). */
async function examples(): Promise<PlaygroundExample[]> {
  return Promise.all(
    EXAMPLES.map(async (e) => {
      const text = await readFile(path.join(REPO, e.file), "utf8");
      const source = text
        .split("\n")
        .filter((l) => !/^# test-/.test(l))
        .join("\n");
      return { id: e.id, title: e.title, group: e.group, source, native: "native" in e ? e.native : undefined };
    }),
  );
}

export default async function PlaygroundPage({ searchParams }: PageProps<"/playground">) {
  const { example } = await searchParams;
  const all = await examples();
  const initial = typeof example === "string" && (all.some((e) => e.id === example) || example === "shared") ? example : "hello";
  return (
    <main id="main" className="mx-auto flex w-full max-w-[96rem] flex-1 flex-col px-4 py-6 sm:px-6 lg:h-[calc(100svh-3.5rem)]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Playground</h1>
          <p className="text-muted-foreground text-sm">Checked as you type and run in your browser, with BinX&apos;s own compiler front end (WebAssembly).</p>
        </div>
        <p className="text-muted-foreground inline-flex max-w-xl items-start gap-1.5 text-xs leading-5">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          Programs run in an interpreter with the same results as native code, processes and channels included. Networking (`net`, `http.serve`) needs
          the native compiler.
        </p>
      </div>
      {/* Keyed by the example, so opening another one (from the command palette, say) starts fresh. */}
      <Playground key={initial} examples={all} initial={initial} />
    </main>
  );
}
