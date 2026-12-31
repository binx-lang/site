// node --test src/components/cat/commands.test.ts
import assert from "node:assert/strict";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import type { Binx } from "./brain";
// @ts-expect-error node reads the file as it is, and wants its whole name
import { census, run } from "./commands.ts";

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
  for (const [line, want] of [["java", "coffee"], ["rust", "crab"], ["windows", "blue"], ["Windows 11", "blue"], ["gopher", "fetch"], ["pspspsps", "psps"], ["  Meow! ", "meow"], ["treat", "treat"], ["sudo sit", "earn sudo"], ["null", "knock"]]) {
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
