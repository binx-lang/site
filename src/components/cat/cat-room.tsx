"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Binx, type Part } from "./brain";
import styles from "./cat.module.css";
import { DEEDS } from "./lines";
import { Voice } from "./sound";
import { Stage } from "./stage";

const BUTTONS = [
  ["Pet the cat", "pet"],
  ["Give treat", "treat"],
  ["Pspspsps", "psps"],
  ["Compliment cat", "compliment"],
  ["Leave cat alone", "leave"],
] as const;

/** The part of him that is at this place on the screen. */
function partAt(stage: Stage, x: number, y: number): Part | null {
  const look = stage.look;
  if (!look) return null;
  const size = (at: { far: number }) => (look.zoom * window.innerHeight * 0.5) / at.far;
  const near = (p: { x: number; y: number; far: number }, r: number) => Math.hypot(p.x - x, p.y - y) < r * size(p);
  if (near(stage.onScreen(stage.headPoint([0, -0.03, 0.18])), 0.035)) return "nose";
  if (near(stage.onScreen(stage.headPoint([0, 0.05, 0])), 0.2)) return "head";
  const at = (p: [number, number, number]) => stage.onScreen(stage.inRoom(p));
  const j = look.joints;
  if (j.tail.slice(1).some((p) => near(at(p), 0.07))) return "tail";
  if ([j.frontL, j.frontR, j.backL, j.backR].some((leg) => near(at(leg[3]), 0.08))) return "paw";
  if (near(at(j.chest), 0.2) || near(at(j.belly), 0.24) || near(at(j.pelvis), 0.26)) return "body";
  return null;
}

export function CatRoom() {
  const picture = useRef<HTMLCanvasElement>(null);
  const hairs = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const cat = useRef<Binx | null>(null);
  const hush = useRef(0);
  const voice = useRef<Voice | null>(null);
  const [loud, setLoud] = useState(false);
  const [broken, setBroken] = useState(false);
  const [words, setWords] = useState<{ text: string; n: number } | null>(null);
  const [deed, setDeed] = useState<string | null>(null);

  const speak = useCallback((text: string, long = false) => {
    setWords((w) => ({ text, n: (w?.n ?? 0) + 1 }));
    window.clearTimeout(hush.current);
    hush.current = window.setTimeout(() => setWords(null), (long ? 4200 : 2400) + text.length * 45);
  }, []);

  useEffect(() => {
    const canvas = picture.current!;
    let stage: Stage;
    try {
      stage = new Stage(canvas, hairs.current!);
    } catch (e) {
      console.error("cat:", e);
      const say = window.setTimeout(() => setBroken(true));
      return () => window.clearTimeout(say);
    }
    let gone = 0;
    const praise = (id: string) => {
      setDeed(id);
      window.clearTimeout(gone);
      gone = window.setTimeout(() => setDeed(null), 5200);
    };
    const binx = new Binx(speak, praise, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    cat.current = binx;
    stage.write("null");
    binx.onWord = (word) => stage.write(word);
    binx.onSound = (what) => voice.current?.[what]();
    const hello = window.setTimeout(() => binx.tell(binx.memory.visits > 1 ? ["Oh. You again.", "You came back. I didn't wait. Much."] : ["What."]), 1500);

    let frame = 0, then = performance.now(), typed = "";
    const place = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * 2 - 1, y = 1 - ((e.clientY - box.top) / box.height) * 2;
      binx.mouse.speed += Math.hypot(x - binx.mouse.x, y - binx.mouse.y);
      Object.assign(binx.mouse, { x, y, here: true });
      return [e.clientX - box.left, e.clientY - box.top] as const;
    };
    const move = (e: PointerEvent) => {
      const [x, y] = place(e);
      if (e.target === canvas) canvas.style.cursor = partAt(stage, x, y) ? "grab" : "default";
    };
    const press = (e: PointerEvent) => {
      const [x, y] = place(e);
      const part = partAt(stage, x, y);
      if (part) binx.touch(part);
    };
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || (e.target as HTMLElement).closest?.("input, textarea")) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed === "meow") binx.meow();
    };
    window.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", press);
    window.addEventListener("keydown", key);

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - then) / 1000);
      then = now;
      voice.current?.purr(binx.purr);
      stage.draw(binx.update(dt, now / 1000, canvas.clientWidth / canvas.clientHeight), now);
      const at = stage.onScreen(stage.headPoint([0.17, 0.2, 0]));
      const el = bubble.current;
      if (el) {
        const x = Math.min(canvas.clientWidth - el.offsetWidth - 12, Math.max(12, at.x)), y = Math.max(el.offsetHeight + 12, at.y);
        el.style.transform = `translate(${x}px, ${y}px) translateY(-100%)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    if (process.env.NODE_ENV !== "production") Object.assign(window, { binx });
    return () => {
      cancelAnimationFrame(frame);
      voice.current?.on(false);
      window.clearTimeout(hello);
      window.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", press);
      window.removeEventListener("keydown", key);
    };
  }, [speak]);

  const sound = () => {
    voice.current ??= new Voice();
    voice.current.on(!loud);
    setLoud(!loud);
  };

  return (
    <main className={styles.room}>
      <h1 className="sr-only">Binx, the cat who lives on this page</h1>
      <canvas ref={picture} className={styles.canvas} role="img" aria-label="Binx, a black cat with yellow eyes, on a round rug in a blue room." />
      <canvas ref={hairs} className={styles.canvas} aria-hidden />
      <div ref={bubble} className={styles.bubble} role="status" data-on={words ? "" : undefined}>
        {words && <span key={words.n} data-code={words.text.startsWith("error:") || words.text.startsWith("warning:") ? "" : undefined}>{words.text}</span>}
      </div>
      {deed && (
        <div className={styles.deed} role="status">
          <strong>{DEEDS[deed][0]}</strong>
          <span>{DEEDS[deed][1]}</span>
        </div>
      )}
      {broken ? (
        <p className={styles.wait}>Binx needs WebGL to be seen. Somebody is in here all the same.</p>
      ) : (
        <div className={styles.buttons}>
          {BUTTONS.map(([label, what]) => (
            <button key={what} type="button" onClick={() => cat.current?.[what]()}>{label}</button>
          ))}
          <button type="button" aria-pressed={loud} onClick={sound}>{loud ? "Sound: on" : "Sound: off"}</button>
        </div>
      )}
    </main>
  );
}
