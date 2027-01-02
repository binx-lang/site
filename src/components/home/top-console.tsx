"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MOMENTS, momentsOf } from "@/components/home/top-story";

const COMMAND = "binx top";
const SECOND = 1000; // binx top draws its screen again every second

/**
 * A real run of `binx top`, played at the speed it had: a café's shop with 1,200
 * visitors, whose payment service stops for a while (scripts/binx-top has the programs
 * and the recorder). The sentences beside it follow, and lead to their moment when
 * clicked. It plays only while on screen; with reduced motion it stands still.
 */
export function TopConsole({ frames }: { frames: string[][] }) {
  const moments = useMemo(() => momentsOf(frames), [frames]);
  // Which second of the recording; -1 while the command is being typed.
  const [at, setAt] = useState(() => moments.indexOf(1) + 6);
  const [typed, setTyped] = useState(COMMAND.length);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let begun = false;
    const seen = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting && !begun && !still) {
          begun = true;
          setTyped(0);
          setAt(-1);
          setPlaying(true);
        }
      },
      { threshold: 0.25 },
    );
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    if (at < 0 && typed < COMMAND.length) {
      const t = setTimeout(() => setTyped(typed + 1), 70);
      return () => clearTimeout(t);
    }
    const last = at === frames.length - 1;
    const t = setTimeout(() => setAt(last ? 0 : at + 1), last ? 3 * SECOND : at < 0 ? 500 : SECOND);
    return () => clearTimeout(t);
  }, [playing, visible, at, typed, frames.length]);

  const moment = at < 0 ? 0 : moments[at];
  const screen = at < 0 ? [`$ ${COMMAND.slice(0, typed)}`] : frames[at];

  return (
    <div className="home-top" data-reveal="">
      <figure className="home-terminal home-terminal-window" aria-label="binx top watching a shop while its payment service stops and comes back">
        <figcaption className="home-window-bar">
          <span className="home-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span aria-hidden="true">{COMMAND}</span>
          <button type="button" className="home-top-play" onClick={() => setPlaying(!playing)}>
            {playing ? "Pause" : "Play"}
          </button>
        </figcaption>
        <div ref={box} className="home-terminal-body home-top-screen" aria-hidden="true">
          {frames[0].map((_, i) => (
            <p key={i} data-look={at >= 0 && MOMENTS[moment].line.test(screen[i] ?? "") ? "" : undefined}>
              {screen[i] ?? ""}
              {at < 0 && i === 0 && <span className="home-cursor" />}
            </p>
          ))}
        </div>
      </figure>
      <ol className="home-top-story">
        {MOMENTS.map((m, i) => (
          <li key={m.name}>
            <button type="button" aria-current={i === moment ? "step" : undefined} onClick={() => setAt(moments.indexOf(i))}>
              <strong>{m.name}</strong>
              <span>{m.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
