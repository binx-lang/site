"use client";

import { useId, useState } from "react";

/**
 * The story on the home page: a teaser, then the whole story behind a button.
 * The rest opens in place with an animated height (none with reduced
 * motion), and while closed it's inert, so neither the keyboard nor a screen
 * reader lands in hidden text.
 */
export function Story({ teaser, rest }: { teaser: React.ReactNode; rest: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      {teaser}
      <div id={id} className="home-story-more" data-open={open ? "" : undefined} inert={!open}>
        <div>{rest}</div>
      </div>
      <button type="button" className="home-story-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? "Show less" : "Read the whole story"}
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </>
  );
}
