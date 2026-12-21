"use client";

import { useEffect } from "react";

/**
 * Brings each `[data-reveal]` block of the home page in as it scrolls into
 * view (the look is in globals.css, under `.home[data-motion]`). Without
 * JavaScript, or with reduced motion, `data-motion` is never set and every
 * block simply shows. Each block is revealed once.
 */
export function HomeMotion() {
  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".home");
    if (!main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const blocks = Array.from(main.querySelectorAll<HTMLElement>("[data-reveal]"));
    // Blocks already on screen stay as they are: nothing blinks on load.
    const fold = window.innerHeight;
    for (const b of blocks) if (b.getBoundingClientRect().top < fold) b.dataset.shown = "";
    main.dataset.motion = "";

    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.shown = "";
          seen.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const b of blocks) if (!("shown" in b.dataset)) seen.observe(b);
    return () => seen.disconnect();
  }, []);
  return null;
}
