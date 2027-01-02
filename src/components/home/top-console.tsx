"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { type Change, MOMENTS, ROWS, momentsOf, screensOf } from "@/components/home/top-story";

const COMMAND = "binx top";
const SECOND = 1000; // binx top draws its screen again every second
const LATER = "/binx-top.json"; // what comes after the first minute

/**
 * A real run of `binx top`, played at the speed it had: somebody types the command in an
 * empty console, and from there on time goes forward, for minutes. It's a café's shop that
 * has just started, with 1,200 visitors, whose payment service stops for a while
 * (scripts/binx-top has the programs and the recorder). The sentences beside it follow, and
 * lead to their moment when clicked. It waits while it isn't on screen; with reduced motion
 * it stands still.
 */
export function TopConsole({ start }: { start: Change[] }) {
  const first = useMemo(() => screensOf(start), [start]);
  const [screens, setScreens] = useState(first);
  const moments = useMemo(() => momentsOf(screens), [screens]);
  // Which second of the recording; -1 while the command is being typed.
  const [at, setAt] = useState(-1);
  const [typed, setTyped] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let begun = false;
    const seen = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (begun || e.intersectionRatio < 0.5) return;
        begun = true;
        if (still) setAt(momentsOf(first).indexOf(1) + 6);
        else setPlaying(true);
      },
      { threshold: [0, 0.5] },
    );
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, [first]);

  // The minutes after the first one, asked for once, and only by who watches.
  useEffect(() => {
    if (at < 5 || asked.current) return;
    asked.current = true;
    fetch(LATER)
      .then((r) => (r.ok ? r.json() : []))
      .then((more: Change[]) => setScreens([...first, ...screensOf(more, first.at(-1))]))
      .catch(() => {}); // it stops at the end of the first minute
  }, [at, first]);

  useEffect(() => {
    if (!playing || !visible || at === screens.length - 1) return;
    if (at >= 0) {
      const t = setTimeout(() => setAt(at + 1), SECOND);
      return () => clearTimeout(t);
    }
    // An empty console for a moment, one letter after the other, and Enter.
    const done = typed === COMMAND.length;
    const t = setTimeout(() => (done ? setAt(0) : setTyped(typed + 1)), typed === 0 ? 1400 : done ? 700 : COMMAND[typed] === " " ? 220 : 130);
    return () => clearTimeout(t);
  }, [playing, visible, at, typed, screens.length]);

  const again = () => {
    setAt(-1);
    setTyped(0);
    setPlaying(true);
  };

  const moment = at < 0 ? -1 : moments[at];

  return (
    <div className="home-top" data-reveal="">
      <figure className="home-terminal home-terminal-window" aria-label="binx top watching a shop while its payment service stops and comes back">
        <figcaption className="home-window-bar">
          <span className="home-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span aria-hidden="true">{at < 0 ? "Terminal" : COMMAND}</span>
          <span className="home-top-keys">
            {at >= 0 && (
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
            at < 0 ? (
              <p key={i}>
                {i === 0 && (
                  <>
                    <span className="home-prompt">~/cafe $ </span>
                    {COMMAND.slice(0, typed)}
                    <span className="home-cursor" />
                  </>
                )}
              </p>
            ) : (
              <p key={i} data-look={MOMENTS[moment].line.test(screens[at][i]) ? "" : undefined}>
                {screens[at][i]}
              </p>
            ),
          )}
        </div>
      </figure>
      <ol className="home-top-story">
        {MOMENTS.map((m, i) => (
          <li key={m.name}>
            <button type="button" aria-current={i === Math.max(moment, 0) ? "step" : undefined} onClick={() => setAt(moments.indexOf(i))}>
              <strong>{m.name}</strong>
              <span>{m.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
