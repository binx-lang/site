// npm test: what Google is told about a page that was opened, and by whom it can be said.

import assert from "node:assert/strict";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

// The site's files import each other without ".ts"; node wants it.
registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
});
const { count, report } = await import("./visit");

const PAGES = new Set(["/", "/docs", "/playground"]);
const said = (more: object = {}) => JSON.stringify({ page: "/docs", from: "github.com", visit: 1234, ...more });

let sent: { url: string; body: string }[] = [];
beforeEach(() => {
  sent = [];
  globalThis.fetch = (async (url: string, init: { body: string }) => {
    sent.push({ url, body: init.body });
    return new Response(null, { status: 204 });
  }) as unknown as typeof fetch;
});

function request(text: string, more: Record<string, string> = {}) {
  return new Request("https://binx-lang.org/visit", {
    method: "POST",
    body: text,
    headers: { origin: "https://binx-lang.org", "user-agent": "Mozilla/5.0 Safari/605", "content-length": String(text.length), cookie: "_ga=GA1.1.5", "x-forwarded-for": "203.0.113.7", ...more },
  });
}

test("a page is counted with its address, the site that led to it, and a number", async () => {
  assert.ok(await count(request(said()), PAGES, "G-1", "s3"));
  assert.equal(sent[0].url, "https://www.google-analytics.com/mp/collect?measurement_id=G-1&api_secret=s3");
  const params = JSON.parse(sent[0].body).events[0].params;
  assert.equal(params.page_location, "https://binx-lang.org/docs");
  assert.equal(params.page_referrer, "https://github.com/");
  assert.equal(params.session_id, "1234");
});

test("nothing about the visitor gets to Google", async () => {
  await count(request(said({ name: "Léa", email: "lea@example.com" })), PAGES, "G-1", "s3");
  for (const secret of ["203.0.113.7", "Safari", "GA1", "Léa", "example.com"]) assert.ok(!sent[0].body.includes(secret), secret);
});

test("a page that isn't ours, and anything odd, is refused", () => {
  for (const page of ["/nowhere", "https://evil.example/", "/docs?token=1", "/playground#code=cHI=", 5, null]) assert.equal(report(said({ page }), PAGES), null, String(page));
  for (const visit of [0, -1, 1.5, 2 ** 31, "1234", null]) assert.equal(report(said({ visit }), PAGES), null, String(visit));
  for (const text of ["", "null", "[]", "{", "5", said({ more: "x".repeat(2_000) })]) assert.equal(report(text, PAGES), null, text.slice(0, 20));
});

test("who led here is the name of a site, or nothing", () => {
  for (const from of ["<script>", "a b.com", "github.com/israel?x=1", "x".repeat(100) + ".com", 7]) {
    assert.ok(!("page_referrer" in report(said({ from }), PAGES)!.events[0].params), String(from));
  }
});

test("other sites, programs and huge requests count nothing", async () => {
  assert.ok(!(await count(request(said(), { origin: "https://evil.example" }), PAGES, "G-1", "s3")));
  assert.ok(!(await count(request(said(), { "user-agent": "Googlebot/2.1" }), PAGES, "G-1", "s3")));
  assert.ok(!(await count(request(said(), { "content-length": "5000000" }), PAGES, "G-1", "s3")));
  assert.ok(!(await count(request(said()), PAGES, "G-1", undefined)));
  assert.ok(!(await count(request(said()), PAGES, "", "s3")));
  assert.equal(sent.length, 0);
});

test("a flood stops at a thousand a minute, and the next minute counts again", async () => {
  const at = 9_000_000_000_000;
  let counted = 0;
  for (let i = 0; i < 1_200; i++) if (await count(request(said()), PAGES, "G-1", "s3", at)) counted++;
  assert.equal(counted, 1_000);
  assert.ok(await count(request(said()), PAGES, "G-1", "s3", at + 60_000));
});

test("Google being away is nobody's problem", async () => {
  globalThis.fetch = (async () => {
    throw new Error("no network");
  }) as unknown as typeof fetch;
  assert.equal(await count(request(said()), PAGES, "G-1", "s3", 9_100_000_000_000), false);
});
