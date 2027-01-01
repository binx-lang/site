// npm test: with the switch off, nobody is asked and nothing is sent, whatever else is set.

import assert from "node:assert/strict";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { test } from "node:test";

// The site's files import each other without ".ts"; node wants it.
registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
});
process.env.NEXT_PUBLIC_STATISTICS = "off";
process.env.NEXT_PUBLIC_GOOGLE_TAG = "GTM-TEST";
process.env.GOOGLE_ANALYTICS_ID = "G-TEST";
const { ANALYTICS_ID, GOOGLE_TAG } = await import("./settings");
const { askAgain, choice, isAsking, start, tell } = await import("./statistics");

test("switched off, nobody is asked and nothing is sent", () => {
  const sent: unknown[] = [];
  const put = (name: string, value: unknown) => Object.defineProperty(globalThis, name, { value, configurable: true });
  put("window", {});
  put("location", { hostname: "binx-lang.org", hash: "" });
  put("navigator", {});
  put("localStorage", { getItem: () => "yes", setItem() {} }); // Said yes on another day.
  put("document", { createElement: () => ({}), head: { append: (s: unknown) => sent.push(s) }, referrer: "" });
  put("fetch", async (url: string) => void sent.push(url));
  askAgain();
  assert.ok(!isAsking());
  assert.equal(choice(), "no");
  start();
  tell("/docs");
  assert.deepEqual(sent, []);
  assert.equal(GOOGLE_TAG + ANALYTICS_ID, "");
});
