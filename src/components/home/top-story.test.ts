import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const { MOMENTS, momentsOf } = await import(new URL("./top-story.ts", import.meta.url).href);

const frames: string[][] = JSON.parse(readFileSync(new URL("./top-frames.json", import.meta.url), "utf8"));

test("the recording tells the whole story, each moment long enough to read", () => {
  const moments = momentsOf(frames);
  for (let m = 0; m < MOMENTS.length; m++) {
    const seconds = moments.filter((x: number) => x === m).length;
    assert.ok(seconds >= 3, `moment ${m} lasts ${seconds} s`);
  }
});

test("the line to look at is on the screen", () => {
  const moments = momentsOf(frames);
  frames.forEach((f, i) => assert.ok(f.some((l) => MOMENTS[moments[i]].line.test(l)), `second ${i}`));
});

test("every screen has the same height, and nothing of the computer it was made on", () => {
  for (const f of frames) {
    assert.equal(f.length, 35);
    assert.ok(!/Users|israel|\/private/.test(f.join("\n")));
  }
});
