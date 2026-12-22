"use client";

import { useEffect, useRef } from "react";

/**
 * A number that counts up quickly when it comes into view: "149,000", "0.08 s", "339 MB".
 * The page is served with the final text (search engines and no-JavaScript readers see it);
 * with reduced motion it never moves.
 */
export function CountUp({ text, ms = 650 }: { text: string; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const m = text.match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const [, before, digits, after] = m;
    const target = Number(digits.replaceAll(",", ""));
    const decimals = digits.includes(".") ? digits.split(".")[1].length : 0;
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
        const eased = 1 - Math.pow(1 - t, 3);
        show(t < 1 ? (decimals ? target * eased : Math.round(target * eased)) : target);
        if (t < 1) frame = requestAnimationFrame(tick);
        else el.textContent = text;
      };
      frame = requestAnimationFrame(tick);
    };

    show(0);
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
  }, [text, ms]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
      {text}
    </span>
  );
}
