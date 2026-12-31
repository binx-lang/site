// node --test src/components/cat/commands.test.ts
import assert from "node:assert/strict";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import type { Binx } from "./brain";
import type { Look } from "./stage";
// @ts-expect-error node reads the file as it is, and wants its whole name
import { census, run } from "./commands.ts";
// @ts-expect-error node reads the file as it is, and wants its whole name
import { UPDATE } from "./update.ts";

// The site's files import each other without ".ts"; node wants it.
registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
});

/** A cat that only notes what it was asked. */
function cat(cats: number, company: unknown = null) {
  const asked: string[] = [];
  const it = new Proxy({ cats, company, doing: "sit" } as Record<string, unknown>, {
    get: (known, name: string) => (name in known ? known[name] : (...args: unknown[]) => { asked.push([name, ...args].join(" ")); }),
  });
  return { it: it as unknown as Binx, asked };
}

// Found by Israel on the first evening: with two cats in the room, `binx check` said "1 cat".
test("binx check counts every cat", () => {
  assert.equal(census({ cats: 1 }), "0 errors, 0 warnings, 1 cat.");
  assert.equal(census({ cats: 2 }), "0 errors, 0 warnings, 2 cats.");
  assert.equal(census({ cats: 1_000_002 }), "0 errors, 0 warnings, 1,000,002 cats.");
  const two = cat(2).it, said = new Set(Array.from({ length: 200 }, () => run(two, "binx check")));
  assert.ok(said.has("0 errors, 0 warnings, 2 cats."));
  for (const s of said) assert.doesNotMatch(String(s), /\b1 cat\b/);
});

test("spawn takes a cat, or a number of them", () => {
  for (const [line, want] of [["spawn cat", "spawn"], ["spawn(cat)", "spawn"], ["binx spawn cat", "spawn"], ["spawn 1 cat", "spawn"], ["spawn 1_000_000 cats", "scatter 1000000"], ["SPAWN 5000 processes", "scatter 5000"]]) {
    const c = cat(1);
    run(c.it, line);
    assert.deepEqual(c.asked, [want], line);
  }
  const none = cat(1);
  assert.match(String(run(none.it, "spawn 0 cats")), /Zero cats/);
  assert.deepEqual(none.asked, []);
});

test("commands reach the cat, and nonsense gets an answer", () => {
  for (const [line, want] of [["java", "coffee"], ["rust", "crab"], ["windows", "blue"], ["Windows 11", "blue"], ["puss in boots", "plead"], ["gato de botas", "plead"], ["please", "plead"], ["gopher", "fetch"], ["pspspsps", "psps"], ["  Meow! ", "meow"], ["treat", "treat"], ["sudo sit", "earn sudo"], ["null", "knock"]]) {
    const c = cat(1);
    run(c.it, line);
    assert.equal(c.asked[0], want, line);
  }
  assert.match(String(run(cat(1).it, "frobnicate")), /frobnicate/);
  assert.equal(run(cat(1).it, "   "), undefined);
  // Every word that a rule names has its answer.
  const source = readFileSync(new URL("./commands.ts", import.meta.url), "utf8");
  for (const [, words] of source.matchAll(/when: \/\^\(([^)]*(?:\([^)]*\)[^)]*)*)\)\$\/, run: \(_, \[word\]\)/g))
    for (const word of words.replace(/\(\\\.js\)\?|\((ql|db|uction)\)\?/g, "").replace("stack ?overflow", "stack overflow").replace("tests?", "tests").split("|"))
      assert.ok(typeof run(cat(1).it, word) === "string", `nothing to say about ${word}`);
  for (const word of ["next.js", "postgresql", "mongodb", "production", "test", "stackoverflow", "chatgpt", "bitcoin", "macos", "k8s"]) assert.ok(run(cat(1).it, word), word);
  for (const line of ["teams", "excel", "internet explorer", "clippy", "cargo build", "unsafe { }", "zig", "sql", "c++", ".net"]) assert.match(String(run(cat(1).it, line)), /\w{2}.* /, line);
});

test("a cat that crashes says where, as a BinX program does", async () => {
  // @ts-expect-error the same
  const { ENDINGS, VISITORS, obituary } = await import("./lines.ts");
  for (const who of Object.values(VISITORS) as (typeof VISITORS)[keyof typeof VISITORS][]) {
    const lines = obituary(who, false).split("\n"), code = lines[3], mark = lines[4];
    assert.match(lines[0], /^panic: /);
    assert.equal(lines.at(-1), "       this process stopped; the rest of the program goes on");
    // The ^ stands under something, and the column is its own.
    const at = mark.indexOf("^");
    assert.notEqual((code[at] ?? " ").trim(), "", who.name);
    assert.equal(Number(lines[1].split(":").at(-1)), at - code.indexOf("|") - 1, who.name);
    assert.match(obituary(who, true), /^stopped: PID 2/);
    const others = new Set(ENDINGS.map((_: string, i: number) => obituary(who, false, i + 1)));
    assert.equal(others.size, ENDINGS.length);
    for (const text of others as Set<string>) {
      assert.doesNotMatch(text, /NAME|\\/);
      assert.match(text, /this process stopped; the rest of the program goes on$/);
    }
  }
});

// Found by Israel: while he licked a paw, his whiskers were drawn in front of it.
test("a raised paw hides the whiskers behind it, and nothing else does", async () => {
  // @ts-expect-error the same
  const { hidden, LIMBS } = await import("./body.ts");
  const a = new Float32Array(80), b = new Float32Array(80);
  for (let i = 0; i < 80; i += 4) { a.set([0, -50, 0, 0.05], i); b.set([0, -51, 0, 0.05], i); }
  a.set([0.1, 0.5, 0.5, 0.05], LIMBS[0] * 4);
  b.set([0.1, 1.0, 0.5, 0.05], LIMBS[0] * 4);
  type Place = [number, number, number];
  const eye: Place = [0.1, 0.8, 4];
  assert.equal(hidden([0.1, 0.8, 0.3], eye, a, b), true, "behind the paw");
  assert.equal(hidden([0.1, 0.8, 0.9], eye, a, b), false, "in front of it");
  assert.equal(hidden([0.4, 0.8, 0.3], eye, a, b), false, "beside it");
  assert.equal(hidden([0.1, 1.2, 0.3], eye, a, b), false, "above it");
});

// Found with the crash on a phone: an act that began while he was out of sight left him there.
test("whatever interrupts him out of sight brings him back", async () => {
  Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, window: { setTimeout } });
  const { Binx: Real } = await import("./brain");
  for (const trip of ["zoomies", "fetch", "gift"] as const) {
    const it = new Real(() => {}, () => {}, false) as unknown as Record<"zoomies" | "fetch" | "gift" | "groom", () => void> & { root: { x: number }; update(dt: number, t: number, wide: number): void };
    let t = 0, out = 0;
    const live = (seconds: number, until = () => false) => { for (let i = 0; i < seconds * 30 && !until(); i++) it.update(1 / 30, t += 1 / 30, 0.6); };
    it[trip]();
    live(12, () => { out = Math.max(out, Math.abs(it.root.x)); return out > 2; });
    assert.ok(out > 2, `${trip} takes him out`);
    it.groom();
    live(5);
    assert.ok(Math.abs(it.root.x) < 1, `${trip}: he is at ${it.root.x}`);
  }
});

test("67: his paws go up and down in turn, and he puts them back", async () => {
  Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, window: { setTimeout: () => 0 } });
  for (const line of ["67", "6-7", "6 7", "six seven", "SIX SEVEEEEN!", "six-seven"]) {
    const c = cat(1);
    run(c.it, line);
    assert.deepEqual(c.asked, ["sixSeven"], line);
  }
  assert.match(String(run(cat(1).it, "6*7")), /always 4/);
  const { Binx: Real } = await import("./brain");
  for (const calm of [false, true]) {
    const heard: string[] = [];
    const it = new Real(() => {}, () => {}, calm);
    it.onSound = (what) => heard.push(what);
    it.sixSeven();
    let t = 0, six = 0, seven = 0, both = 0;
    const live = (seconds: number) => {
      for (let i = 0; i < seconds * 30; i++) {
        const { joints: { frontL, frontR }, weigh } = it.update(1 / 30, t += 1 / 30, 1.6), more = frontL[3][1] - frontR[3][1];
        if (more > (calm ? 0.06 : 0.2)) six++;
        if (more < (calm ? -0.06 : -0.2)) seven++;
        if (weigh && weigh.left > 0.5 && weigh.right > 0.5) both++;
      }
    };
    live(6.5);
    assert.ok(six > 10 && seven > 10, `up ${six} and ${seven} times`);
    assert.equal(both, 0, "one number at a time");
    assert.deepEqual(heard.slice(0, 4), ["six", "seven", "six", "seven"].slice(0, heard.length));
    live(1);
    const after = it.update(1 / 30, t, 1.6);
    assert.equal(after.weigh, undefined);
    assert.equal(it.doing, "innocent");
  }
});

// Found while looking at 67: whatever interrupted him on his way to the toy began that way again, for ever.
test("he plays with his toy when he gets there, and can be stopped on the way", async () => {
  Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, window: { setTimeout: () => 0 } });
  const { Binx: Real } = await import("./brain");
  const start = () => {
    const it = new Real(() => {}, () => {}, false);
    Object.assign(it.look.toy, { here: true, at: [-0.5, 0.078, 0.2] });
    it.fetch();
    return it;
  };
  const stopped = start();
  stopped.update(1 / 30, 1, 1.6);
  assert.equal(stopped.doing, "walk");
  stopped.sixSeven();
  assert.equal(stopped.doing, "six seven");
  const left = start(), did = new Set<string>();
  for (let i = 0; i < 9 * 30; i++) { left.update(1 / 30, i / 30, 1.6); did.add(left.doing); }
  assert.ok(did.has("play"), [...did].join());
});

// Found by Israel: with two cats in the room, both moved their ears at the same moment.
test("two cats never move together", async () => {
  Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} } });
  // @ts-expect-error node reads the file as it is, and wants its whole name
  const { Guest } = await import("./brain.ts");
  const one = new Guest(() => {}, "rusty", false, false), two = new Guest(() => {}, "rusty", false, false);
  type Look = { ears: number[]; breath: number };
  const seen: [Look, Look][] = [];
  for (let i = 0; i < 60 * 40; i++) {
    const [a, b] = [one, two].map((c) => c.update(1 / 60, i / 60, 1.7));
    seen.push([{ ears: [...a.ears], breath: a.breath }, { ears: [...b.ears], breath: b.breath }]);
  }
  // How much two rows of numbers go together: 1 is always, 0 is not at all.
  const together = (x: number[], y: number[]) => {
    const mean = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length, mx = mean(x), my = mean(y);
    const sum = (f: (i: number) => number) => x.reduce((s, _, i) => s + f(i), 0);
    return sum((i) => (x[i] - mx) * (y[i] - my)) / Math.sqrt(sum((i) => (x[i] - mx) ** 2) * sum((i) => (y[i] - my) ** 2));
  };
  for (const ear of [0, 1]) assert.ok(together(seen.map(([a]) => a.ears[ear]), seen.map(([, b]) => b.ears[ear])) < 0.75, `ear ${ear}`);
  // Each ear still moves, and flicks.
  for (const ear of [0, 1]) {
    const at = seen.map(([a]) => a.ears[ear]);
    assert.ok(Math.max(...at) - Math.min(...at) > 0.2);
  }
  // Breathing begins at another moment, too.
  assert.ok(seen.slice(0, 60).some(([a, b]) => Math.abs(a.breath - b.breath) > 0.0003));
});

// Found by Israel: his mouth and nose were painted on the paw in front of them.
test("the nose and the mouth are painted on the head only", () => {
  const code = readFileSync(new URL("./shader.ts", import.meta.url), "utf8");
  for (const part of ["float nose = ", "float cleft = "]) {
    const line = code.split("\n").find((l) => l.trim().startsWith(part));
    assert.match(line ?? "", /\* here;$/, part);
  }
});

// Found by Israel: to turn his back he stayed seated, and spun round like a statue.
test("he turns round on his paws", async () => {
  Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} } });
  // @ts-expect-error node reads the file as it is, and wants its whole name
  const { Guest } = await import("./brain.ts");
  // @ts-expect-error the same
  const { place } = await import("./body.ts");
  const cat = new Guest(() => {}, "rusty", false, false);
  const inside = cat as unknown as { root: { x: number; z: number; turn: number }; goal: { x: number; z: number; turn: number }; go: (act: object) => void };
  inside.root.x = 0; inside.root.z = 0; inside.root.turn = 0;
  Object.assign(inside.goal, { x: 0, z: 0, turn: 0 });
  inside.go({ name: "sit", left: 60, pose: "sit", look: "off" });
  let i = 0;
  const later = (seconds: number, each: (paws: number[][]) => void = () => {}) => {
    for (let n = 0; n < seconds * 60; n++) {
      const { joints: j } = cat.update(1 / 60, i++ / 60, 1.7);
      each([j.frontL, j.frontR, j.backL, j.backR].map((leg: number[][]) => place(leg[3] as [number, number, number], inside.root)));
    }
  };
  later(3);
  inside.goal.turn = Math.PI * 0.92;
  let before: number[][] | null = null, highest = 0, held = 0, frames = 0, turn = inside.root.turn;
  later(5, (paws) => {
    const spin = (inside.root.turn - turn) * 60;
    turn = inside.root.turn;
    assert.ok(spin < 2, "never faster than a cat");
    if (before && spin > 1.2) {
      const was = before, speeds = paws.map((p, k) => Math.hypot(p[0] - was[k][0], p[2] - was[k][2]) * 60);
      frames++;
      if (speeds.filter((s) => s < 0.12).length >= 2) held++;
      highest = Math.max(highest, ...paws.map((p) => p[1]));
    }
    before = paws;
  });
  assert.ok(Math.abs(inside.root.turn - Math.PI * 0.92) < 0.05, "he got there");
  assert.ok(frames > 30 && held / frames > 0.8, `two paws hold the floor: ${held} of ${frames}`);
  assert.ok(highest > 0.09, `and the others leave it: ${highest}`);
});

// Found by Israel: it went from 31% back to 30%, and 100% was gone before anybody read it.
test("the blue screen only counts up, and 100% stays long enough to read", () => {
  const steps = UPDATE.filter((u): u is [number, number] => u[0] !== "boot");
  steps.slice(1).forEach(([at], i) => assert.ok(at > steps[i][0], `${steps[i][0]}% and then ${at}%`));
  const [last, stays] = steps[steps.length - 1];
  assert.equal(last, 100);
  assert.ok(stays >= 1500);
  assert.equal(UPDATE[UPDATE.length - 1][0], "boot");
});

test("the big eyes grow, and are over by themselves or with a treat", async () => {
  const { Binx: Real } = await import("./brain");
  // @ts-expect-error the same
  const { FELL, PLEADED } = await import("./lines.ts");
  for (const treat of [false, true]) {
    const said: string[] = [], it = new Real((x: string) => { said.push(x); }, () => {}, false) as unknown as { plead(): void; treat(): void; doing: string; look: Look; update(dt: number, t: number, wide: number): Look };
    let t = 0, most = 0;
    const live = (s: number) => { for (let i = 0; i < s * 30; i++) { const l = it.update(1 / 30, t += 1 / 30, 1.7); most = Math.max(most, l.plead ?? 0); } };
    live(0.5);
    it.plead();
    live(5);
    assert.equal(it.doing, "plead");
    assert.ok(most > 0.9 && it.look.pupil > 0.9, `${most}, ${it.look.pupil}`);
    if (treat) it.treat(); else live(5);
    assert.notEqual(it.doing, "plead");
    assert.equal(it.look.plead, 0);
    assert.ok((treat ? FELL : PLEADED).includes(said[said.length - 1]), said[said.length - 1]);
  }
});
