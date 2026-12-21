"use client";

import { useEffect, useId, useRef, useState } from "react";

// How much of the rest shows under the fade while closed.
const PEEK = 128;

/**
 * The story on the home page: the teaser, then the start of the rest fading
 * out under a thin line with a round, gently pulsing button. The button opens
 * the whole story in place (the height animates; not with reduced motion) and
 * turns its arrow up to close it again. While closed, the rest is inert, so
 * neither the keyboard nor a screen reader lands in half-hidden text.
 */
export function Story({ teaser, rest }: { teaser: React.ReactNode; rest: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);

  // The closed height follows the teaser (it wraps differently per width);
  // the open one is the whole text.
  useEffect(() => {
    const measure = () => {
      const b = body.current;
      const h = head.current;
      if (!b || !h) return;
      b.style.setProperty("--story-closed", `${h.offsetHeight + PEEK}px`);
      b.style.setProperty("--story-open", `${b.scrollHeight}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    if (head.current) watch.observe(head.current);
    if (body.current?.lastElementChild) watch.observe(body.current.lastElementChild);
    return () => watch.disconnect();
  }, []);

  const toggle = () => {
    const closing = open;
    setOpen(!open);
    // Closing from far down: bring the story back into view.
    if (closing && body.current && body.current.getBoundingClientRect().top < 0) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      body.current.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
  };

  return (
    <>
      <div ref={body} className="home-story-body" data-open={open ? "" : undefined}>
        <div ref={head}>{teaser}</div>
        <div id={id} inert={!open}>
          {rest}
        </div>
      </div>
      <div className="home-story-cut" data-open={open ? "" : undefined}>
        <button
          type="button"
          className="home-story-toggle"
          aria-expanded={open}
          aria-controls={id}
          aria-label={open ? "Show less" : "Read the whole story"}
          onClick={toggle}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </>
  );
}
