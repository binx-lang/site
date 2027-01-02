import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const load = (file: string) => import(new URL(file, import.meta.url).href);
const { Shop, ROWS, age } = await load("./top-shop.ts");
const { MOMENTS } = await load("./top-story.ts");

// What the real `binx top` showed of a real shop like this one, at these seconds.
const real: Record<string, string[]> = JSON.parse(readFileSync(new URL("./top-real.json", import.meta.url), "utf8"));

// The same line whatever the numbers are: its words, and where each column ends.
const shape = (line: string) => line.replace(/^(\w+ \(pid).*/, "$1").replace(/LAST \d+ M/, "LAST N M").replace(/ +[+-]?[\d.,]+( (B|KB|MB|GB|ns|µs|ms|s))?(?= |$)/g, (n) => "#".padStart(n.length));

test("each line is written as the real binx top writes it", () => {
  const shop = new Shop();
  const shapes = new Set<string>();
  const titles = new Set<string>();
  for (let s = 0; s <= 130; s++) {
    shop.tick();
    for (const l of shop.screen()) {
      shapes.add(shape(l));
      if (/^[ A-Z\d]{6}/.test(l)) titles.add(l.trimEnd());
    }
  }
  for (const [second, screen] of Object.entries(real)) {
    for (const l of screen) {
      if (/^(cafe|memory|\d| +\.\.\.)/.test(l)) continue; // sentences, not columns
      if (/^ *[A-Z][A-Z ]/.test(l)) assert.ok(titles.has(l), `second ${second}: ${l}`);
      else if (!/ago|just now|payments/.test(l)) assert.ok(shapes.has(shape(l)), `second ${second}: ${l}`);
    }
  }
});

test("it goes on for ever: the second hour is as good as the first minute", () => {
  const shop = new Shop();
  for (let s = 0; s <= 7300; s++) {
    shop.tick();
    const screen = s < 200 || s % 97 === 0 ? shop.screen() : null;
    if (!screen) continue;
    assert.equal(screen.length, ROWS, `second ${s}`);
    assert.ok(screen[0].includes(` up ${age(s * 1000)} `), screen[0]);
    assert.ok(!/NaN|undefined|Infinity|--/.test(screen.join("\n").replace("`--all`", "")), screen.join("\n"));
    assert.ok(Math.max(...screen.map((l: string) => l.length)) <= 90);
  }
});

test("the story has its four moments, each long enough to read, with its line on the screen", () => {
  const shop = new Shop();
  const seconds = [0, 0, 0, 0];
  for (let s = 0; s < 40; s++) {
    shop.tick();
    seconds[shop.moment]++;
    assert.ok(
      shop.screen().some((l: string) => MOMENTS[shop.moment].line.test(l)),
      `second ${s}`,
    );
  }
  assert.ok(
    seconds.every((n) => n >= 3),
    String(seconds),
  );
});

test("the numbers belong together", () => {
  const shop = new Shop();
  let answered = 0;
  for (let s = 0; s < 400; s++) {
    shop.tick();
    const text = shop.screen().join("\n");
    const n = (r: RegExp) => Number(text.match(r)?.[1].replace(/,/g, "") ?? NaN);
    assert.equal(n(/^([\d,]+) processes:/m), n(/^web server, port 3100 +([\d,]+)/m) + 4);
    assert.equal(n(/^serve_conn +([\d,]+)/m), n(/^web server, port 3100 +([\d,]+)/m));
    const all = n(/^since the start +([\d,]+)/m);
    assert.ok(all >= answered);
    answered = all;
  }
  assert.ok(answered > 200_000, String(answered));
});
