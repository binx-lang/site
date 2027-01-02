import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const { MOMENTS, ROWS, momentsOf, screensOf } = await import(new URL("./top-story.ts", import.meta.url).href);

const read = (file: string) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));
const first: string[][] = screensOf(read("./top-start.json"));
const later: string[][] = screensOf(read("../../../public/binx-top.json"), first.at(-1));
const all = [...first, ...later];

// "up 1m 5s" in seconds.
const age = (screen: string[]) => {
  const [, h, m, s] = screen[0].match(/ up (?:(\d+)h ?)?(?:(\d+)m ?)?(?:(\d+)s)?/) ?? [];
  return Number(h ?? 0) * 3600 + Number(m ?? 0) * 60 + Number(s ?? 0);
};

test("it begins with the shop's first second, and time only goes forward", () => {
  assert.ok(age(all[0]) <= 1, all[0][0]);
  for (let i = 1; i < all.length; i++) {
    const step = age(all[i]) - age(all[i - 1]);
    assert.ok(step >= 0 && step <= 3, `second ${i}: ${all[i - 1][0]} -> ${all[i][0]}`);
  }
});

test("it goes on for minutes", () => {
  assert.ok(all.length > 9 * 60, `${all.length} s`);
});

test("the first part tells the whole story, each moment long enough to read", () => {
  const moments = momentsOf(first);
  for (let m = 0; m < MOMENTS.length; m++) {
    const seconds = moments.filter((x: number) => x === m).length;
    assert.ok(seconds >= 3, `moment ${m} lasts ${seconds} s`);
  }
});

test("the line to look at is on the screen", () => {
  const moments = momentsOf(first);
  first.forEach((s, i) => assert.ok(i < 2 || s.some((l) => MOMENTS[moments[i]].line.test(l)), `second ${i}`));
});

test("every screen fits, and has nothing of the computer it was made on", () => {
  for (const s of all) {
    assert.equal(s.length, ROWS);
    assert.ok(!/Users|israel|\/private/.test(s.join("\n")));
  }
});
