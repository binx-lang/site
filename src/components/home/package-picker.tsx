"use client";

import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type PackageSample = {
  id: string;
  label: string;
  /** What the package is for, in a few words. */
  text: string;
  /** The `binx add` commands (and any other), highlighted as shell. */
  setup: string;
  /** An extra file the code needs (gRPC's .proto), highlighted, and the
   *  command that reads it. */
  extra?: { file: string; html: string; then: string };
  /** The BinX code, highlighted. */
  code: string;
  readme: string;
};

/**
 * The packages as chips: picking one shows how to add it (the command comes
 * first, so nobody pastes BinX into a terminal) and a few lines that use it.
 * The chips are a tab list: arrow keys move between them.
 */
export function PackagePicker({ packages }: { packages: PackageSample[] }) {
  const [current, setCurrent] = useState(0);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const p = packages[current];

  const move = (to: number) => {
    const next = (to + packages.length) % packages.length;
    setCurrent(next);
    chips.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Packages" className="home-chips">
        {packages.map((pkg, i) => (
          <button
            key={pkg.id}
            ref={(el) => {
              chips.current[i] = el;
            }}
            id={`package-tab-${pkg.id}`}
            type="button"
            role="tab"
            aria-selected={i === current}
            aria-controls="package-panel"
            tabIndex={i === current ? 0 : -1}
            onClick={() => setCurrent(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") move(i + 1);
              else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(i - 1);
              else if (e.key === "Home") move(0);
              else if (e.key === "End") move(packages.length - 1);
              else return;
              e.preventDefault();
            }}
            className={cn(i === current && "is-active")}
          >
            {pkg.label}
          </button>
        ))}
      </div>

      <div id="package-panel" role="tabpanel" aria-labelledby={`package-tab-${p.id}`} className="home-package">
        <div key={p.id} className="home-fade">
          <div className="home-package-head">
            <p>{p.text}</p>
            <a href={p.readme} target="_blank" rel="noreferrer" className="home-link">
              The {p.label} guide
            </a>
          </div>
          <div className="home-window home-package-window">
            <p className="home-window-bar">
              <span className="home-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span>1. In a terminal, in your project</span>
            </p>
            <div className="home-code home-code-shell" dangerouslySetInnerHTML={{ __html: p.setup }} />
            {p.extra && (
              <>
                <p className="home-window-bar home-window-bar-inner">2. Save {p.extra.file}</p>
                <div className="home-code" dangerouslySetInnerHTML={{ __html: p.extra.html }} />
                <p className="home-window-bar home-window-bar-inner">3. Back in the terminal</p>
                <div className="home-code home-code-shell" dangerouslySetInnerHTML={{ __html: p.extra.then }} />
              </>
            )}
            <p className="home-window-bar home-window-bar-inner">{p.extra ? 4 : 2}. In main.bx, then binx run main.bx</p>
            <div className="home-code" dangerouslySetInnerHTML={{ __html: p.code }} />
          </div>
        </div>
      </div>
    </div>
  );
}
