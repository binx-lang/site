"use client";

import { RotateCcw } from "lucide-react";

/** Shown on hover over a list of bars: plays its bars and numbers again. */
export function Replay() {
  return (
    <button
      type="button"
      className="home-replay"
      aria-label="Play this benchmark again"
      title="Play again"
      onClick={(e) => {
        const list = e.currentTarget.parentElement?.querySelector<HTMLElement>(".home-bars");
        if (!list) return;
        delete list.dataset.in;
        void list.offsetWidth; // let the bars go back to zero before they grow again
        requestAnimationFrame(() => {
          list.dataset.in = "";
        });
      }}
    >
      <RotateCcw className="size-3.5" />
    </button>
  );
}
