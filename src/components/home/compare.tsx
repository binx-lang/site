"use client";

import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type Sample = { id: string; label: string; file: string; html: string };

/**
 * The same small function in a language the reader knows (picked with the
 * tabs) beside BinX. Both are highlighted on the server; this only switches
 * which one shows. Arrow keys move between tabs, as in any tab list.
 */
export function Compare({ samples, binx }: { samples: Sample[]; binx: string }) {
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);

  // Selects a tab and scrolls the tab list (not the page) to show it whole:
  // on a phone, the list is wider than the screen.
  const select = (i: number, focus = false) => {
    setCurrent(i);
    const tab = tabs.current[i];
    const box = list.current;
    if (tab && box) {
      const left = tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    }
    if (focus) tab?.focus({ preventScroll: true });
  };

  const move = (to: number) => select((to + samples.length) % samples.length, true);

  return (
    <div>
      <div ref={list} role="tablist" aria-label="Compare BinX with" className="home-segmented mx-auto">
        {samples.map((s, i) => (
          <button
            key={s.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            id={`compare-tab-${s.id}`}
            type="button"
            role="tab"
            aria-selected={i === current}
            aria-controls="compare-panel"
            tabIndex={i === current ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") move(i + 1);
              else if (e.key === "ArrowLeft") move(i - 1);
              else if (e.key === "Home") move(0);
              else if (e.key === "End") move(samples.length - 1);
              else return;
              e.preventDefault();
            }}
            className={cn(i === current && "is-active")}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <figure
          id="compare-panel"
          role="tabpanel"
          aria-labelledby={`compare-tab-${samples[current].id}`}
          className="home-pane"
        >
          <figcaption className="home-pane-title">{samples[current].file}</figcaption>
          {/* key: a new sample fades in rather than swapping in place. */}
          <div key={samples[current].id} className="home-pane-code home-fade" dangerouslySetInnerHTML={{ __html: samples[current].html }} />
        </figure>
        <figure className="home-pane home-pane-binx">
          <figcaption className="home-pane-title">greet.bx</figcaption>
          <div className="home-pane-code" dangerouslySetInnerHTML={{ __html: binx }} />
        </figure>
      </div>
    </div>
  );
}
