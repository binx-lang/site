"use client";

import { useEffect, useRef } from "react";

/**
 * A number that counts up quickly when it comes into view: "149,000", "0.08 s", "339 MB".
 * The page is served with the final text (search engines and no-JavaScript readers see it);
 * with reduced motion it never moves.
 */
export function CountUp({ text, ms = 650, stopwatch = false }: { text: string; ms?: number; stopwatch?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const m = text.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, before, digits, after] = m;
    const target = Number(digits.replaceAll(",", ""));
    // A stopwatch shows at least hundredths while it runs, at an even pace.
    const decimals = Math.max(digits.includes(".") ? digits.split(".")[1].length : 0, stopwatch ? 2 : 0);
    const commas = digits.includes(",");
    const show = (v: number) => {
      const n = commas ? v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v.toFixed(decimals);
      el.textContent = `${before}${n}${after}`;
    };

    let frame = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / ms);
        const eased = stopwatch ? t : 1 - Math.pow(1 - t, 3);
        show(t < 1 ? (decimals ? target * eased : Math.round(target * eased)) : target);
        if (t < 1) frame = requestAnimationFrame(tick);
        else el.textContent = text;
      };
      frame = requestAnimationFrame(tick);
    };

    show(0);

    // Inside a list of bars, a number starts with its bars: when the list gets data-in (see motion.tsx),
    // after the same delay. Taking data-in away and back (the replay button) runs it again.
    const list = el.closest<HTMLElement>(".home-bars");
    if (list) {
      let timer = 0;
      const go = () => {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        show(0);
        timer = window.setTimeout(run, stopwatch ? 150 : 150 + Number(list.dataset.delay ?? 0));
      };
      if ("in" in list.dataset) go();
      const watch = new MutationObserver(() => {
        if ("in" in list.dataset) go();
        else {
          clearTimeout(timer);
          cancelAnimationFrame(frame);
          show(0);
        }
      });
      watch.observe(list, { attributes: true, attributeFilter: ["data-in"] });
      return () => {
        watch.disconnect();
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        el.textContent = text;
      };
    }

    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        run();
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = text;
    };
  }, [text, ms, stopwatch]);

  return (
    // As wide as the final text from the start (the values use a monospace font), so nothing beside it moves
    // when the count gains a digit, from 9.99 s to 10.00 s.
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums", display: "inline-block", minWidth: `${text.length}ch`, textAlign: "end" }}>
      {text}
    </span>
  );
}
