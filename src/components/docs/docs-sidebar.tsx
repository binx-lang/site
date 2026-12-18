"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { markWords, useDocsSearch } from "@/components/docs/use-docs-search";
import { SearchHighlight } from "@/components/search-highlight";
import { cn } from "@/lib/utils";

export interface SidebarGroup {
  title: string;
  pages: { href: string; title: string }[];
}

export function DocsSidebar({
  groups,
  onNavigate,
}: {
  groups: SidebarGroup[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const { hits, ready } = useDocsSearch(query);

  const words = markWords(query);

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the docs"
          aria-label="Search the docs"
          className="bg-background focus-visible:ring-ring/40 h-10 w-full rounded-lg border ps-9 pe-8 text-sm outline-none focus-visible:ring-3"
        />
      </div>

      {query.trim().length > 1 ? (
        <div>
          <p
            className="text-muted-foreground mb-2 px-3 text-xs"
            aria-live="polite"
          >
            {!ready
              ? "Searching…"
              : hits.length === 0
                ? "No results"
                : `${hits.length} result${hits.length === 1 ? "" : "s"}`}
          </p>
          <ul className="space-y-1">
            {hits.map((h) => (
              <li key={h.href}>
                <Link
                  href={h.href}
                  onClick={() => {
                    setQuery("");
                    onNavigate?.();
                  }}
                  className="hover:bg-muted block rounded-lg px-3 py-2"
                >
                  <span className="block text-sm font-medium">
                    <SearchHighlight text={h.title} words={words} />
                  </span>
                  {h.href.includes("#") && (
                    <span className="text-muted-foreground block text-xs">
                      {h.pageTitle}
                    </span>
                  )}
                  <span className="text-muted-foreground mt-0.5 line-clamp-2 block text-xs">
                    <SearchHighlight text={h.snippet} words={words} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <nav aria-label="Documentation" className="space-y-6">
          {groups.map((g) => (
            <div key={g.title}>
              <p className="text-foreground mb-2 px-3 text-xs font-semibold tracking-wide uppercase">
                {g.title}
              </p>
              <ul className="space-y-0.5">
                {g.pages.map((p) => {
                  const active = pathname === p.href;
                  return (
                    <li key={p.href}>
                      <Link
                        href={p.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block rounded-lg px-3 py-1.5 text-sm transition-colors",
                          active
                            ? "bg-muted text-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
                        )}
                      >
                        {p.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      )}
    </div>
  );
}
