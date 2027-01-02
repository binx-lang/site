// npm test: visits are counted on the public site, unless somebody turned it off.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

// The site's files import each other without ".ts"; node wants it.
registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
});
process.env.NEXT_PUBLIC_STATISTICS = "on";
process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID = "G-TEST";
const { choice, choose, did, isAsking, start } = await import("./statistics");

let kept: Map<string, string>;
let loaded: string[];
let cookies: string[];
let reloads: number;
let page: { hostname: string; hash: string; pathname: string };
let heard: Record<string, (event: unknown) => void>;

/** What Google's script was told, in order. */
const said = () => (window.dataLayer ?? []).map((one) => Array.from(one as ArrayLike<unknown>));

function browser(more: { signal?: boolean; closed?: boolean } = {}) {
  kept = new Map();
  loaded = [];
  cookies = [];
  reloads = 0;
  page = { hostname: "binx-lang.org", hash: "", pathname: "/" };
  const closed = () => {
    throw new Error("storage is closed");
  };
  const put = (name: string, value: unknown) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  heard = {};
  put("window", {});
  put("history", { pushState: (_: unknown, __: string, to: string) => void (page.pathname = to) });
  put("addEventListener", (name: string, f: () => void) => void (heard[name] = f));
  put("location", Object.assign(page, { reload: () => void reloads++ }));
  put("navigator", { globalPrivacyControl: more.signal });
  put("localStorage", more.closed ? { getItem: closed, setItem: closed } : { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) });
  put("document", {
    createElement: () => ({}),
    addEventListener: (name: string, f: (event: unknown) => void) => void (heard[name] = f),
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

test("a new visitor is told, and counted, without advertising", () => {
  assert.equal(choice(), "told");
  assert.ok(isAsking());
  start();
  start();
  assert.deepEqual(loaded, ["https://www.googletagmanager.com/gtag/js?id=G-TEST"]);
  const [consent, , config] = said();
  assert.deepEqual(consent.slice(0, 2), ["consent", "default"]);
  assert.deepEqual(consent[2], { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  assert.deepEqual(config, ["config", "G-TEST", { allow_google_signals: false, allow_ad_personalization_signals: false }]);
});

test("an OK takes the notice away", () => {
  choose("yes");
  assert.equal(choice(), "yes");
  assert.ok(!isAsking());
  assert.equal(reloads, 0);
});

test("a page's title is there before Google's script looks at the new address", () => {
  start({ "/": "BinX", "/docs/web": "Requests · BinX" });
  history.pushState({}, "", "/docs/web");
  assert.deepEqual(said().at(-1), ["set", { page_title: "Requests · BinX" }]);
  page.pathname = "/";
  heard.popstate({});
  assert.deepEqual(said().at(-1), ["set", { page_title: "BinX" }]);
  history.pushState({}, "", "/not-a-page");
  assert.deepEqual(said().at(-1), ["set", { page_title: "/not-a-page" }]);
});

test("what people do is said by its name only", () => {
  did("run_code"); // Before the script, or with it off: nobody hears it.
  assert.equal(window.dataLayer, undefined);
  start();
  const click = (href?: string) => heard.click({ target: { closest: () => (href ? { href } : null) } });
  click();
  click("https://example.com/");
  did("copy_install");
  click("https://github.com/binx-lang/compiler/releases/latest");
  click("https://github.com/binx-lang/compiler");
  assert.deepEqual(said().slice(-3), [["event", "copy_install"], ["event", "download"], ["event", "open_github"]]);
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

test("turning it off removes Google's cookies, and nobody else's", () => {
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

test("every page that isn't a doc has its title in the list", () => {
  const list = readFileSync("src/lib/page-titles.ts", "utf8");
  const pages = readdirSync("src/app", { withFileTypes: true }).filter((f) => f.isDirectory() && existsSync(`src/app/${f.name}/page.tsx`));
  assert.ok(pages.length > 9);
  for (const { name } of pages) {
    const title = /title: "([^"]+)"/.exec(readFileSync(`src/app/${name}/page.tsx`, "utf8"))?.[1];
    assert.ok(list.includes(`  ${name}: "${title}",`), `${name}: ${title}`);
  }
});

test("a counted visitor's city goes on the map, once, and nobody else's", () => {
  const sent: string[] = [];
  const before = globalThis.fetch;
  globalThis.fetch = (async (to: string, how: RequestInit) => {
    sent.push(`${how.method} ${to} ${how.body ?? ""}`.trim());
    return new Response(null, { status: 204 });
  }) as typeof fetch;
  try {
    start();
    start();
    assert.deepEqual(sent, ["POST /places/here"]);
    browser();
    page.hostname = "localhost";
    start();
    assert.equal(sent.length, 1);
  } finally {
    globalThis.fetch = before;
  }
});
