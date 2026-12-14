"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** "On this page", with the section being read highlighted (IntersectionObserver, no scroll handler). */
export function OnThisPage({ headings }: { headings: { id: string; text: string; depth: number }[] }) {
  const [active, setActive] = useState(headings[0]?.id);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav aria-label="On this page" className="sticky top-24 max-h-[calc(100svh-8rem)] overflow-y-auto">
      <p className="text-foreground mb-3 text-xs font-semibold tracking-wide uppercase">On this page</p>
      <ul className="space-y-1 border-s text-sm">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "location" : undefined}
              className={cn(
                "-ms-px block border-s py-1 transition-colors",
                h.depth > 2 ? "ps-6" : "ps-3",
                active === h.id ? "border-foreground text-foreground font-medium" : "text-muted-foreground hover:text-foreground border-transparent",
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
