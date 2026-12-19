import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import Link from "next/link";

import { OnThisPage } from "@/components/docs/on-this-page";
import { TableHints } from "@/components/docs/table-hints";
import type { Heading } from "@/lib/content";

/** A rendered markdown page: title, summary line, body, "on this page", optional prev/next. */
export function DocArticle({
  eyebrow,
  title,
  html,
  headings,
  source,
  minutes,
  prev,
  next,
  wide,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  html: string;
  headings: Heading[];
  source: string;
  minutes: number;
  prev?: { href: string; title: string };
  next?: { href: string; title: string };
  wide?: boolean;
}) {
  const toc = headings.filter((h) => h.depth <= 3);
  return (
    <div className="xl:flex xl:items-start xl:gap-12">
      <article className={wide ? "max-w-[80ch] min-w-0 flex-1" : "max-w-[74ch] min-w-0 flex-1"}>
        <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          {eyebrow}
          {eyebrow && <span>·</span>}
          <span>{minutes} min read</span>
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <div className="prose-binx mt-8" dangerouslySetInnerHTML={{ __html: html }} />
        <TableHints key={source} />

        <div className="mt-12 flex items-center justify-between border-t pt-6 text-sm">
          <span className="text-muted-foreground inline-flex items-center gap-1.5">
            <FileText className="size-4" />
            Source: <code className="font-mono text-xs">{source}</code>
          </span>
        </div>

        {(prev || next) && (
          <nav className="mt-6 grid gap-4 sm:grid-cols-2" aria-label="Pagination">
            {prev ? (
              <Link href={prev.href} className="hover:bg-muted/50 rounded-xl border p-4 transition-colors">
                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                  <ArrowLeft className="size-3.5" /> Previous
                </span>
                <span className="mt-1 block font-medium">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={next.href} className="hover:bg-muted/50 rounded-xl border p-4 text-end transition-colors">
                <span className="text-muted-foreground flex items-center justify-end gap-1 text-xs">
                  Next <ArrowRight className="size-3.5" />
                </span>
                <span className="mt-1 block font-medium">{next.title}</span>
              </Link>
            )}
          </nav>
        )}
      </article>
      {toc.length >= 3 && (
        <aside className="hidden w-60 shrink-0 xl:block print:hidden">
          <OnThisPage headings={toc} />
        </aside>
      )}
    </div>
  );
}
