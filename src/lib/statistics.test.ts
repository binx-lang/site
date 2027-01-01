// npm test: Google loads after a yes, on the public site, and never otherwise.

import assert from "node:assert/strict";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

// The site's files import each other without ".ts"; node wants it.
registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
});
process.env.NEXT_PUBLIC_GOOGLE_TAG = "GTM-TEST";
const { choice, choose, isAsking, start, tell } = await import("./statistics");

let kept: Map<string, string>;
let loaded: string[];
let cookies: string[];
let reloads: number;
let page: { hostname: string; hash: string };

function browser(more: { signal?: boolean; closed?: boolean } = {}) {
  kept = new Map();
  loaded = [];
  cookies = [];
  reloads = 0;
  page = { hostname: "binx-lang.org", hash: "" };
  const closed = () => {
    throw new Error("storage is closed");
  };
  const put = (name: string, value: unknown) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  put("window", {});
  put("location", Object.assign(page, { reload: () => void reloads++ }));
  put("navigator", { globalPrivacyControl: more.signal });
  put("localStorage", more.closed ? { getItem: closed, setItem: closed } : { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) });
  put("document", {
    createElement: () => ({}),
    head: { append: (s: { src: string }) => loaded.push(s.src) },
    get cookie() {
      return "theme=dark; _ga=GA1.1; _ga_XK745VBKTM=GS2";
    },
    set cookie(text: string) {
      cookies.push(text);
    },
  });
}

beforeEach(() => browser());

test("a new visitor is asked, and not counted", () => {
  assert.equal(choice(), "ask");
  assert.ok(isAsking());
  assert.deepEqual(loaded, []);
});

test("a yes is kept, and loads the container once, without advertising", () => {
  choose("yes");
  assert.equal(choice(), "yes");
  assert.ok(!isAsking());
  start();
  start();
  assert.deepEqual(loaded, ["https://www.googletagmanager.com/gtm.js?id=GTM-TEST"]);
  const first = Array.from(window.dataLayer![0] as ArrayLike<unknown>);
  assert.deepEqual(first.slice(0, 2), ["consent", "default"]);
  assert.deepEqual(first[2], { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
});

test("only the public site counts", () => {
  for (const host of ["localhost", "binx-lang.vercel.app", "site-git-launch.vercel.app"]) {
    page.hostname = host;
    start();
  }
  assert.deepEqual(loaded, []);
});

test("a link with somebody's code is never counted", () => {
  page.hash = "#code=cHJpbnQoMSk=";
  start();
  assert.deepEqual(loaded, []);
});

test("a no after a yes removes Google's cookies, and nobody else's", () => {
  choose("yes");
  choose("no");
  assert.equal(choice(), "no");
  assert.equal(reloads, 1);
  assert.ok(cookies.length > 0 && cookies.every((c) => c.startsWith("_ga") && c.includes("max-age=0")));
  assert.ok(cookies.some((c) => c.startsWith("_ga_XK745VBKTM=") && c.includes("domain=.binx-lang.org")));
});

test("a browser that asks not to be tracked, or keeps nothing, is a no", () => {
  browser({ signal: true });
  assert.equal(choice(), "no");
  assert.ok(!isAsking());
  browser({ closed: true });
  choose("yes");
  assert.equal(choice(), "no");
});

test("a page is told once, by its path, with the site that led to the first one", () => {
  const said: string[] = [];
  globalThis.fetch = (async (url: string, init: { body: string }) => void said.push(`${url} ${init.body}`)) as unknown as typeof fetch;
  Object.assign(document, { referrer: "https://news.example.com/item?id=7" });
  page.hostname = "localhost";
  tell("/docs");
  assert.equal(said.length, 0);
  page.hostname = "binx-lang.org";
  page.hash = "#code=cHJpbnQoMSk=";
  for (const path of ["/playground", "/playground", "/docs"]) tell(path);
  assert.equal(said.length, 2);
  assert.match(said[0], /^\/visit \{"page":"\/playground","from":"news\.example\.com","visit":\d+\}$/);
  assert.match(said[1], /"page":"\/docs","from":""/);
});

test("without the setting, nobody is asked and nothing is sent", async () => {
  process.env.NEXT_PUBLIC_GOOGLE_TAG = "";
  const off = (await import("./statistics.ts?off" as string)) as typeof import("./statistics");
  const said: string[] = [];
  globalThis.fetch = (async (url: string) => void said.push(url)) as unknown as typeof fetch;
  off.askAgain();
  assert.ok(!off.isAsking());
  localStorage.setItem("binx-statistics", "yes");
  assert.equal(off.choice(), "no");
  off.start();
  off.tell("/docs");
  assert.deepEqual([...loaded, ...said], []);
});
