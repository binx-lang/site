import { readFile } from "node:fs/promises";
import path from "node:path";

import { Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { stop } from "@/components/home/kit";
import { Playground, type PlaygroundExample } from "@/components/playground/playground";
import { REPO } from "@/lib/content";
import { EXAMPLES } from "@/lib/examples";

import binx from "../../../content/version.json";

export const metadata: Metadata = {
  title: "Playground",
  description: "Write, check and run BinX in your browser. Nothing to install.",
};

/** The examples' source, read from the binx repository (test markers removed). */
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
    <main id="main" className="home mx-auto flex w-full max-w-(--page-max) flex-1 flex-col px-(--page-pad) pb-6 lg:h-[calc(100svh-3.5rem)]">
      <header className="home-playground-head">
        <div>
          <p className="home-launch">
            Playground <span aria-hidden="true">·</span>{" "}
            <Link href="/changelog" title="What changed in this version" className="underline-offset-4 hover:underline">
              BinX {binx.version}
            </Link>
          </p>
          <h1 className="home-title mt-2">{stop("Write it. Run it.")}</h1>
        </div>
        <p className="home-body flex max-w-md items-start gap-2">
          <Info className="mt-1.5 size-3.5 shrink-0" />
          <span>
            Checked as you type and run in your browser, with BinX&apos;s own compiler front end. Processes and channels work; networking (
            <code className="font-mono text-xs">net</code>, <code className="font-mono text-xs">http.serve</code>) needs the native compiler.
          </span>
        </p>
      </header>
      {/* Keyed by the example, so opening another one (from the command palette, say) starts fresh. */}
      <Playground key={initial} examples={all} initial={initial} />
    </main>
  );
}
