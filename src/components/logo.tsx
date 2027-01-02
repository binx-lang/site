"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * The BinX mark: an original, minimal cat head (BinX is named after an imaginary cat; see /about).
 *
 * It plays a little: the eyes follow the pointer anywhere on the page, it blinks now and then, an ear
 * twitches every few seconds, and hovering it makes it squint happily (^^). The movement uses element
 * transforms only (they animate on every browser, Safari and phones included), and all of it is off
 * when the viewer asked for reduced motion.
 */
export function LogoMark({ className, playful = true }: { className?: string; playful?: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const [blink, setBlink] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Eyes follow the pointer (at most ~1 unit of the 32-unit drawing).
  useEffect(() => {
    if (!playful || reduced) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      frame = 0;
      const svg = svgRef.current;
      const eyes = eyesRef.current;
      if (!svg || !eyes || !last) return;
      const r = svg.getBoundingClientRect();
      const dx = last.clientX - (r.left + r.width / 2);
      const dy = last.clientY - (r.top + r.height * 0.57);
      const dist = Math.hypot(dx, dy);
      const reach = Math.min(dist / 160, 1);
      const x = dist ? (dx / dist) * 1.1 * reach : 0;
      const y = dist ? (dy / dist) * 0.9 * reach : 0;
      eyes.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [playful, reduced]);

  // Blinks at random moments, 2.5 to 7 seconds apart (sometimes twice).
  useEffect(() => {
    if (!playful || reduced) return;
    let t: ReturnType<typeof setTimeout>;
    const schedule = () => {
      t = setTimeout(
        () => {
          setBlink(true);
          setTimeout(() => setBlink(false), 160);
          if (Math.random() < 0.25) {
            setTimeout(() => setBlink(true), 320);
            setTimeout(() => setBlink(false), 480);
          }
          schedule();
        },
        2500 + Math.random() * 4500,
      );
    };
    schedule();
    return () => clearTimeout(t);
  }, [playful, reduced]);

  const live = playful && !reduced;
  return (
    <svg ref={svgRef} viewBox="0 0 32 32" aria-hidden="true" className={cn("binx-cat size-7 shrink-0 overflow-visible", live && "binx-cat-live", className)}>
      <rect width="32" height="32" rx="8" className="fill-foreground" />
      {/* The ears reach deep into the head, so that no gap shows, also while they twitch. */}
      <g className="fill-background">
        <path className="binx-ear-l" d="M7.6 14.2 7.9 6.4c.05-.72.87-1.07 1.42-.6l6.8 5.74L9 17Z" />
        <path className="binx-ear-r" d="M24.4 14.2 24.1 6.4c-.05-.72-.87-1.07-1.42-.6l-6.8 5.74L23 17Z" />
        <ellipse cx="16" cy="18.4" rx="9.8" ry="8.5" />
      </g>
      {/* Open eyes (follow the pointer, blink) */}
      <g className="binx-eyes-open">
        <g ref={eyesRef}>
          <g className={cn("binx-eyes", blink && "binx-blink")}>
            <ellipse cx="12.4" cy="18.2" rx="1.45" ry="2.1" className="fill-brand" />
            <ellipse cx="19.6" cy="18.2" rx="1.45" ry="2.1" className="fill-brand" />
          </g>
        </g>
      </g>
      {/* Happy eyes (^^), shown on hover */}
      <g className="binx-eyes-happy stroke-brand" fill="none" strokeWidth="1.3" strokeLinecap="round">
        <path d="M10.9 19.1q1.5-2 3 0" />
        <path d="M18.1 19.1q1.5-2 3 0" />
      </g>
      <path d="M15 21.7h2l-1 1.1Z" className="fill-foreground" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("group/logo inline-flex items-center gap-2.5 leading-none font-semibold tracking-tight", className)}>
      <LogoMark />
      <span>BinX</span>
    </span>
  );
}
