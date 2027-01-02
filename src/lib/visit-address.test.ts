import assert from "node:assert/strict";
import { test } from "node:test";

const { plainAddress } = await import(new URL("./visit-address.ts", import.meta.url).href);

test("nobody's code or words go to the statistics, and campaigns do", () => {
  const site = "https://binx-lang.org";
  for (const [from, to] of [
    ["/docs/web", "/docs/web"],
    ["/playground#code=Zm4gbWFpbigp", "/playground"],
    ["/playground?x=1#code=a?utm_source=b", "/playground"],
    ["/docs?q=my+secret&utm_source=reddit", "/docs?utm_source=reddit"],
    ["/?utm_source=x&utm_Email=me&utm_campaign=launch", "/?utm_source=x&utm_campaign=launch"],
    ["/?a=b?utm_source=c", "/"],
  ])
    assert.equal(plainAddress(site + from), site + to, from);
});
