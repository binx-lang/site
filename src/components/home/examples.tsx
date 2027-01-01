"use client";

import { useRef, useState } from "react";

import { Terminal, type Exchange } from "@/components/home/terminal";
import { cn } from "@/lib/utils";

export type Example = { file: string; about: string; html: string; exchanges: Exchange[]; label: string; caption: string };

/** The window at the top: a few whole programs, one tab for each, and what each one does when it runs. */
export function Examples({ examples }: { examples: Example[] }) {
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const e = examples[current];

  const move = (to: number) => {
    const i = (to + examples.length) % examples.length;
    setCurrent(i);
    tabs.current[i]?.focus({ preventScroll: true });
  };

  return (
    <>
      <div className="home-window home-rise">
        <div className="home-window-bar home-window-tabs">
          <span className="home-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <div role="tablist" aria-label="Examples">
            {examples.map((x, i) => (
              <button
                key={x.file}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`example-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === current}
                aria-controls="example-panel"
                tabIndex={i === current ? 0 : -1}
                onClick={() => setCurrent(i)}
                onKeyDown={(k) => {
                  if (k.key === "ArrowRight") move(i + 1);
                  else if (k.key === "ArrowLeft") move(i - 1);
                  else return;
                  k.preventDefault();
                }}
                className={cn(i === current && "is-active")}
              >
                {x.file}
              </button>
            ))}
          </div>
        </div>
        <div id="example-panel" role="tabpanel" aria-label={`${e.file}: ${e.about}`}>
          <div key={e.file} className="home-code home-code-hero" dangerouslySetInnerHTML={{ __html: e.html }} />
        </div>
      </div>
      <Terminal key={e.file} exchanges={e.exchanges} label={e.label} />
      <p className="home-caption">{e.caption}</p>
    </>
  );
}
