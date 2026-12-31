"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Binx, type Guest, type Part } from "./brain";
import { HINTS, run } from "./commands";
import styles from "./cat.module.css";
import { DEEDS, ENDINGS, LOST, obituary } from "./lines";
import { frames, paint } from "./wall";
import { Voice } from "./sound";
import { Stage, type Look } from "./stage";

const BUTTONS = [
  ["Pet the cat", "pet"],
  ["Give treat", "treat"],
  ["Pspspsps", "psps"],
  ["Compliment cat", "compliment"],
  ["Leave cat alone", "leave"],
] as const;

// Said the way the compiler says it.
const isCode = (s: string) => /^(error|warning|match|select|test_|treats\.|process|PID|rug |sleeping\()|\n/.test(s);

const day = (ms?: number) => (ms ? new Date(ms).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" }) : "A while ago");

/** The part of him that is at this place on the screen. */
function partAt(stage: Stage, x: number, y: number, look = stage.look): Part | null {
  if (!look) return null;
  const size = (at: { far: number }) => (look.zoom * look.kind.size * window.innerHeight * 0.5) / at.far;
  const near = (p: { x: number; y: number; far: number }, r: number) => Math.hypot(p.x - x, p.y - y) < r * size(p);
  if (near(stage.onScreen(stage.headPoint([0, -0.03, 0.18], look)), 0.035)) return "nose";
  if (near(stage.onScreen(stage.headPoint([0, 0.05, 0], look)), 0.2)) return "head";
  const at = (p: [number, number, number]) => stage.onScreen(stage.inRoom(p, look));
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
  const [reply, setReply] = useState<{ text: string; n: number } | null>(null);
  const answer = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState("");
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);
  const [blue, setBlue] = useState<number | null>(null);
  const [crash, setCrash] = useState<{ text: string; lost?: string } | null>(null);
  const [deed, setDeed] = useState<string | null>(null);
  const [earned, setEarned] = useState<string[]>([]);
  const [read, setRead] = useState<{ id: string; when?: number } | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDialogElement>(null);
  const about = useRef<HTMLDialogElement>(null);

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
    let gone = 0, hung = "", guest: Guest | null = null, hushed = 0, cleared = 0, lines = 0, blueing = 0;
    let endings = Math.floor(Math.random() * ENDINGS.length);
    const ends: Record<string, number> = {};
    const praise = (id: string) => {
      setDeed(id);
      hung = "";
      window.clearTimeout(gone);
      gone = window.setTimeout(() => setDeed(null), 5200);
    };
    const binx = new Binx(speak, praise, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    cat.current = binx;
    stage.write("null");
    binx.onWord = (word) => stage.write(word);
    binx.onCrash = (who, killed) => {
      const name = who.name.toLowerCase();
      // Its own way first; after that, each of the others once before any comes again.
      const turn = ends[name] === undefined ? 0 : (++endings, endings);
      if (!killed) ends[name] = 1;
      const why = LOST[Math.floor(Math.random() * LOST.length)];
      setCrash({ text: obituary(who, killed, turn) });
      window.clearTimeout(cleared);
      window.setTimeout(() => setCrash((c) => c && { ...c, lost: `error: CatNotFound("${name}")\n   = note: ${why}\n   = help: spawn cat` }), 2500);
      cleared = window.setTimeout(() => setCrash(null), 11500);
    };
    binx.onBlue = () => {
      window.clearInterval(blueing);
      let at = 0;
      const steps = [0, 7, 12, 31, 30, 99, 99, 99, 99, 100];
      setBlue(0);
      blueing = window.setInterval(() => {
        if (++at < steps.length) return setBlue((now) => now === null ? null : steps[at]);
        window.clearInterval(blueing);
        setBlue(null);
        binx.afterBlue();
      }, 800);
    };
    binx.onLog = (text) => {
      const id = ++lines;
      setLog((all) => [...all.slice(-3), { id, text }]);
      window.setTimeout(() => setLog((all) => all.filter((l) => l.id !== id)), 9000);
    };
    binx.onForgotten = () => { hung = ""; };
    binx.onGuest = (g) => { guest = g; if (!g) setReply(null); };
    binx.onGuestSpeaks = (text) => {
      setReply((w) => ({ text, n: (w?.n ?? 0) + 1 }));
      window.clearTimeout(hushed);
      hushed = window.setTimeout(() => setReply(null), 2800 + text.length * 45);
    };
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
      if (e.target === canvas) canvas.style.cursor = partAt(stage, x, y) || (guest && partAt(stage, x, y, guest.look)) ? "grab" : "default";
    };
    const press = (e: PointerEvent) => {
      const [x, y] = place(e);
      const { toy } = binx.look, t = stage.onScreen(toy.at), part = partAt(stage, x, y);
      if (toy.here && Math.hypot(t.x - x, t.y - y) < canvas.clientHeight * 0.06) binx.squeak();
      else if (part) binx.touch(part);
      else if (guest && partAt(stage, x, y, guest.look)) guest.touch();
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
      stage.draw(binx.update(dt, now / 1000, canvas.clientWidth / canvas.clientHeight), now, guest?.look, guest?.crash);
      const wide = canvas.clientWidth / canvas.clientHeight;
      if (hung !== wide.toFixed(2)) {
        hung = wide.toFixed(2);
        stage.hang(paint(binx.memory.deeds, wide));
        setEarned([...binx.memory.deeds]);
      }
      // A button lies over each frame, so that it can be opened.
      for (const f of frames(wide)) {
        const el = wall.current?.querySelector<HTMLElement>(`[data-id="${f.id}"]`);
        if (!el) continue;
        const a = stage.onScreen([f.x - f.w / 2, f.y + f.h / 2, -1.75]), b = stage.onScreen([f.x + f.w / 2, f.y - f.h / 2, -1.75]);
        el.style.cssText = `left:${a.x}px;top:${a.y}px;width:${b.x - a.x}px;height:${b.y - a.y}px`;
      }
      const beside = (el: HTMLElement | null, look?: Look, over: HTMLElement | null = null) => {
        if (!el || !look) return;
        const at = stage.onScreen(stage.headPoint([0.17, 0.2, 0], look));
        const x = Math.min(canvas.clientWidth - el.offsetWidth - 12, Math.max(12, at.x));
        let y = Math.max(el.offsetHeight + 12, at.y);
        el.dataset.x = `${x}`;
        el.dataset.y = `${y}`;
        // Two at once don't cover each other.
        if (over?.offsetHeight && el.offsetHeight) {
          const ox = Number(over.dataset.x), oy = Number(over.dataset.y);
          if (x < ox + over.offsetWidth + 6 && ox < x + el.offsetWidth + 6 && y > oy - over.offsetHeight - 6 && oy > y - el.offsetHeight - 6) y = oy + el.offsetHeight + 8;
        }
        el.style.transform = `translate(${x}px, ${y}px) translateY(-100%)`;
      };
      beside(bubble.current, stage.look!);
      beside(answer.current, guest?.look, bubble.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    if (process.env.NODE_ENV !== "production") Object.assign(window, { binx, stage });
    return () => {
      cancelAnimationFrame(frame);
      voice.current?.on(false);
      window.clearTimeout(hello);
      window.clearInterval(blueing);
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
    <main className={styles.room} data-crash={crash && !crash.lost ? "" : undefined}>
      <h1 className="sr-only">Binx, the cat who lives on this page</h1>
      <canvas ref={picture} className={styles.canvas} role="img" aria-label="Binx, a black cat with yellow eyes, on a round rug in a blue room." />
      <canvas ref={hairs} className={styles.canvas} aria-hidden />
      <div ref={wall}>
        {earned.map((id) => (
          <button
            key={id} data-id={id} type="button" className={styles.frame} aria-label={`Read the certificate: ${DEEDS[id][0]}`}
            onClick={() => { setRead({ id, when: cat.current?.memory.when[id] }); paper.current?.showModal(); }}
          />
        ))}
      </div>
      <div ref={bubble} className={styles.bubble} role="status" data-on={words ? "" : undefined}>
        {words && <span key={words.n} data-code={isCode(words.text) ? "" : undefined}>{words.text}</span>}
      </div>
      <div ref={answer} className={styles.bubble} role="status">
        {reply && <span key={reply.n}>{reply.text}</span>}
      </div>
      <ol className={styles.log} aria-live="polite">
        {log.map((l) => <li key={l.id}>{l.text}</li>)}
      </ol>
      {blue !== null && (
        <div className={styles.blue} role="status" onClick={() => setBlue(null)}>
          <div>
            <p className={styles.sad} aria-hidden="true">:(</p>
            <p>Your cat ran into a problem and needs a nap. We&rsquo;re just collecting some fluff, and then he&rsquo;ll restart for you.</p>
            <p>{blue}% complete</p>
            <small>Stop code: NAP_NOT_LESS_OR_EQUAL<br />What failed: paw.sys<br />It wasn&rsquo;t BinX. It wasn&rsquo;t even your computer.</small>
          </div>
        </div>
      )}
      {crash && (
        <div className={styles.crash} role="alert">
          <button type="button" aria-label="Close the error" onClick={() => setCrash(null)}>×</button>
          <pre>{crash.text}</pre>
          {crash.lost && <pre className={styles.lost}>{crash.lost}</pre>}
        </div>
      )}
      {deed && (
        <div className={styles.deed} role="status">
          <strong>{DEEDS[deed][0]}</strong>
          <span>{DEEDS[deed][1]}</span>
          <span>It hangs on the wall now.</span>
        </div>
      )}
      <dialog ref={paper} className={styles.paper} aria-label="Certificate" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {read && (
          <div>
            <p className={styles.small}>Certificate</p>
            <p>This is to admit, with some reluctance, that the human in front of the screen is a</p>
            <h2>{DEEDS[read.id][0]}</h2>
            <p>{DEEDS[read.id][1]}</p>
            <footer>
              <span>
                <svg viewBox="0 0 40 36" aria-hidden><ellipse cx="20" cy="25" rx="10" ry="8" /><ellipse cx="7" cy="16" rx="3.6" ry="5" /><ellipse cx="15.5" cy="8" rx="3.6" ry="5.2" /><ellipse cx="24.5" cy="8" rx="3.6" ry="5.2" /><ellipse cx="33" cy="16" rx="3.6" ry="5" /></svg>
                Binx, owner of this page
              </span>
              <span>{day(read.when)}</span>
            </footer>
            <button type="button" autoFocus onClick={() => paper.current?.close()}>Put it back</button>
          </div>
        )}
      </dialog>
      {broken ? (
        <p className={styles.wait}>Binx needs WebGL to be seen. Somebody is in here all the same.</p>
      ) : (
        <div className={styles.buttons}>
          <form
            className={styles.prompt}
            onSubmit={(e) => {
              e.preventDefault();
              const said = cat.current && run(cat.current, line);
              if (said) cat.current!.tell([said], true);
              setLine("");
            }}
          >
            <label htmlFor="cat-line">&gt;</label>
            <input
              id="cat-line" value={line} onChange={(e) => setLine(e.target.value)} maxLength={80} aria-label="Type a command for the cat"
              placeholder={`spawn cat`} autoComplete="off" autoCapitalize="off" spellCheck={false} list="cat-hints"
            />
            <datalist id="cat-hints">{HINTS.map((h) => <option key={h} value={h} />)}</datalist>
          </form>
          {BUTTONS.map(([label, what]) => (
            <button key={what} type="button" onClick={() => cat.current?.[what]()}>{label}</button>
          ))}
          <button type="button" aria-pressed={loud} onClick={sound}>{loud ? "Sound: on" : "Sound: off"}</button>
        </div>
      )}
      <button type="button" className={styles.credit} onClick={() => about.current?.showModal()}>All you need to know</button>
      <dialog ref={about} className={styles.about} aria-labelledby="cat-about" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div>
          <h2 id="cat-about">All you need to know</h2>
          <p>This is Binx. He lives here. You&rsquo;re visiting.</p>
          <h3>Talking to him</h3>
          <p>Use the buttons, touch him, or type at the <code>&gt;</code>. Start with <code>spawn cat</code>, <code>gopher</code>, <code>java</code>, <code>rust</code>, <code>windows</code> or <code>binx check</code>. There&rsquo;s more. He won&rsquo;t say what.</p>
          <h3>About the teasing</h3>
          <p>He&rsquo;s rude about every language, his own included. We aren&rsquo;t: BinX learned from many of them, and we use several of them every day.</p>
          <h3>What he remembers</h3>
          <p>Your certificates, your treats and how much he likes you. It stays in your browser: nothing is sent anywhere.</p>
          <p><button type="button" className={styles.forget} onClick={() => { cat.current?.forget(); about.current?.close(); }}>Make him forget me</button></p>
          <h3>How he&rsquo;s made</h3>
          <p>There are no photos, videos or 3D files here. He and his room are drawn by a program on your graphics card, and his voice is made on the spot.</p>
          <h3>Credits</h3>
          <ul>
            <li>The stuffed gopher is our own worn-out version of the Go gopher, created by <a href="https://go.dev/blog/gopher">Renee French</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</li>
            <li>The small crab is our own too, and so is the blue screen. Java is a trademark of Oracle, and Windows of Microsoft. The other names belong to their owners too. None of them has anything to do with this cat, and none of them approved him.</li>
          </ul>
          <button type="button" className={styles.done} autoFocus onClick={() => about.current?.close()}>I know enough</button>
        </div>
      </dialog>
    </main>
  );
}
