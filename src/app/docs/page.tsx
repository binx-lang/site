import type { Metadata } from "next";
import Link from "next/link";

import { docs } from "@/lib/content";

export const metadata: Metadata = { title: "Documentation" };

export default async function DocsHome() {
  const all = await docs();
  const groups = [...new Set(all.map((d) => d.group))];
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Documentation</h1>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg leading-8">
        Everything about BinX: installing it, the language, the standard library, concurrency, safety, the command line, and working on BinX itself. Press{" "}
        <kbd className="rounded border px-1.5 font-mono text-xs">/</kbd> to search.
      </p>
      {groups.map((g) => (
        <section key={g} className="mt-12">
          <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{g}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {all
              .filter((d) => d.group === g)
              .map((d) => (
                <Link key={d.slug} href={`/docs/${d.slug}`} className="hover:bg-muted/50 group rounded-xl border p-5 transition-colors">
                  <span className="font-medium">{d.doc.title}</span>
                  <span className="text-muted-foreground mt-1.5 line-clamp-2 block text-sm leading-6">{d.doc.summary}</span>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
