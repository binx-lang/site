"use client";

import { useEffect, useRef, useState } from "react";

// A command and what it prints. `plain` shows the answer in the terminal's
// own colour (a tool's messages) rather than as data.
// `takes`: how long its answer lets itself be waited for, in milliseconds.
export type Exchange = { cmd: string; out: string[]; plain?: boolean; takes?: number };

// Timing, in milliseconds.
const TYPE = 42; // per character typed
const THINK = 260; // after Enter, before the answer
const NEXT = 1100; // between two commands
const REST = 4200; // after the last answer, before starting over

/**
 * A terminal that plays the exchanges: each command is typed a character at a
 * time, its answer appears at once, and after a pause the whole thing starts
 * over. Every line is always laid out (the ones not reached yet are only
 * invisible), so the box never changes size. It plays only while on screen,
 * and with reduced motion it shows the finished session, still.
 */
export function Terminal({
  exchanges,
  label,
  title,
  note,
  className,
}: {
  exchanges: Exchange[];
  label: string;
  // With a title, the terminal is a window with a bar (inside a section);
  // without one, it floats (the hero's).
  title?: string;
  note?: string;
  className?: string;
}) {
  // How far the session has got: the exchange, and how many characters of
  // its command are typed. `shown` is true once its answer is out.
  const [step, setStep] = useState({ at: exchanges.length, typed: 0, shown: true });
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false;
    let state = { at: 0, typed: 0, shown: false };

    const tick = () => {
      const ex = exchanges[state.at];
      let wait: number;
      if (!ex) {
        state = { at: 0, typed: 0, shown: false };
        wait = 500;
      } else if (state.typed < ex.cmd.length) {
        state = { ...state, typed: state.typed + 1 };
        // A little unevenness, as a person types.
        wait = state.typed === ex.cmd.length && ex.takes ? ex.takes : TYPE + ((state.typed * 37) % 5) * 9;
      } else if (!state.shown) {
        state = { ...state, shown: true };
        wait = state.at === exchanges.length - 1 ? REST : NEXT;
      } else {
        state = { at: state.at + 1, typed: 0, shown: false };
        wait = state.at >= exchanges.length ? 0 : THINK;
      }
      setStep(state);
      if (visible) timer = setTimeout(tick, wait);
    };

    const seen = new IntersectionObserver(([entry]) => {
      const now = entry.isIntersecting;
      if (now && !visible) {
        visible = true;
        // Starts from an empty prompt (the server rendered the finished session).
        setStep(state);
        timer = setTimeout(tick, 700);
      } else if (!now && visible) {
        visible = false;
        clearTimeout(timer);
      }
    });
    if (box.current) seen.observe(box.current);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
    };
  }, [exchanges]);

  return (
    <figure className={["home-terminal", title ? "home-terminal-window" : "", className ?? ""].join(" ").trim()} aria-label={label}>
      {title && (
        <figcaption className="home-window-bar" aria-hidden="true">
          <span className="home-dots">
            <span />
            <span />
            <span />
          </span>
          <span>{title}</span>
        </figcaption>
      )}
      {/* The finished session, for screen readers: the animation is decoration. */}
      <div className="sr-only">
        {exchanges.map((e) => (
          <p key={e.cmd}>
            $ {e.cmd} {e.out.join(" ")}
          </p>
        ))}
      </div>
      <div ref={box} className="home-terminal-body" aria-hidden="true">
        {exchanges.map((e, i) => {
          const done = i < step.at || (i === step.at && step.shown);
          const typing = i === step.at && !step.shown;
          const reached = i <= step.at;
          return (
            <div key={e.cmd} className="home-reply">
              <p className={reached ? undefined : "invisible"}>
                <span className="home-prompt">$ </span>
                {typing ? e.cmd.slice(0, step.typed) : e.cmd}
                {typing && <span className="home-cursor" />}
                {/* Keeps the full width while typing, so nothing moves. */}
                {typing && <span className="invisible">{e.cmd.slice(step.typed)}</span>}
              </p>
              {e.out.map((line) => (
                <p key={line} className={`${e.plain ? "home-out-plain" : line.startsWith("HTTP") ? "home-status" : "home-out"} ${done ? "" : "invisible"}`}>
                  {line}
                </p>
              ))}
            </div>
          );
        })}
        <p className={step.at >= exchanges.length - 1 && step.shown ? undefined : "invisible"}>
          <span className="home-prompt">$ </span>
          <span className="home-cursor" />
        </p>
      </div>
      {note && <p className="home-window-note">{note}</p>}
    </figure>
  );
}
