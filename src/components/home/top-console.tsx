"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ROWS, Shop } from "@/components/home/top-shop";
import { MOMENTS } from "@/components/home/top-story";

const COMMAND = "binx top";
const SECOND = 1000; // binx top draws its screen again every second

/**
 * `binx top` at work: somebody types the command in an empty console, and from there on time
 * goes forward, for as long as somebody watches. It looks at a café's shop that has just
 * opened, whose payment service stops for a while; the shop is worked out here, in the
 * browser (top-shop.ts). The sentences beside it follow; a click on one points at its
 * line, whatever the time is, and another click lets them follow again. It waits while it isn't on screen; with reduced motion it stands still.
 */
export function TopConsole() {
  const shop = useRef<Shop | null>(null);
  // What it shows: nothing yet while the command is being typed.
  const [shown, setShown] = useState<{ screen: string[]; moment: number } | null>(null);
  const [typed, setTyped] = useState(0);
  // The sentence that was clicked: its line is pointed at, and time goes on.
  const [chosen, setChosen] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const show = useCallback((s: Shop) => setShown({ screen: s.screen(), moment: s.moment }), []);

  // Opens the shop again and goes to where a moment of the story begins.
  const goTo = useCallback(
    (moment: number, more = 0) => {
      const s = (shop.current = new Shop());
      do s.tick();
      while (s.moment < moment);
      for (let i = 0; i < more; i++) s.tick();
      show(s);
    },
    [show],
  );

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let begun = false;
    const seen = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (begun || e.intersectionRatio < 0.45) return;
        begun = true;
        if (still) goTo(1, 3);
        else setPlaying(true);
      },
      { threshold: [0, 0.45] },
    );
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, [goTo]);

  useEffect(() => {
    if (!playing || !visible) return;
    if (shown) {
      const t = setTimeout(() => {
        if (!shop.current) return;
        shop.current.tick();
        show(shop.current);
      }, SECOND);
      return () => clearTimeout(t);
    }
    // An empty console for a moment, one letter after the other, and Enter.
    const done = typed === COMMAND.length;
    const pause = typed === 0 ? 1400 : done ? 700 : COMMAND[typed] === " " ? 220 : 130;
    const t = setTimeout(() => (done ? goTo(0) : setTyped(typed + 1)), pause);
    return () => clearTimeout(t);
  }, [playing, visible, shown, typed, goTo, show]);

  const again = () => {
    setShown(null);
    setChosen(null);
    setTyped(0);
    setPlaying(true);
  };

  const spoken = chosen ?? shown?.moment ?? 0;

  return (
    <div className="home-top" data-reveal="">
      <figure className="home-terminal home-terminal-window" aria-label="binx top watching a shop while its payment service stops and comes back">
        <figcaption className="home-window-bar">
          <span className="home-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span aria-hidden="true">{shown ? COMMAND : "Terminal"}</span>
          <span className="home-top-keys">
            {shown && (
              <button type="button" onClick={again}>
                Watch again
              </button>
            )}
            <button type="button" onClick={() => setPlaying(!playing)}>
              {playing ? "Pause" : "Play"}
            </button>
          </span>
        </figcaption>
        <div ref={box} className="home-terminal-body home-top-screen" aria-hidden="true">
          {Array.from({ length: ROWS }, (_, i) =>
            shown ? (
              <p key={i} data-look={looked(shown.screen[i], spoken, chosen !== null) ? "" : undefined}>
                {shown.screen[i]}
              </p>
            ) : (
              <p key={i}>
                {i === 0 && (
                  <>
                    <span className="home-prompt">~/cafe $ </span>
                    {COMMAND.slice(0, typed)}
                    <span className="home-cursor" />
                  </>
                )}
              </p>
            ),
          )}
        </div>
      </figure>
      <ol className="home-top-story">
        {MOMENTS.map((m, i) => (
          <li key={m.name}>
            <button type="button" aria-current={i === spoken ? "step" : undefined} aria-pressed={i === chosen} onClick={() => setChosen(i === chosen ? null : i)}>
              <strong>{m.name}</strong>
              <span>{m.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

// The line that the sentence speaks of. (By itself not when every receipt has been sent.)
const looked = (line: string, moment: number, clicked: boolean) => MOMENTS[moment].line.test(line) && (clicked || !/^receipts +0 /.test(line));
