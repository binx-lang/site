// npm test: the map's database, played here by node's own SQLite.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
// @ts-expect-error newer than the types this project has
import { DatabaseSync } from "node:sqlite";
import { beforeEach, test } from "node:test";

registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/[\w-]+$/.test(name) ? `${name}.ts` : name, context),
  load: (url: string, context: object, next: (url: string, context: object) => unknown) =>
    url.endsWith(".json") ? { format: "module", shortCircuit: true, source: `export default ${readFileSync(new URL(url), "utf8")}` } : next(url, context),
});
const { everyPlace, forget, keepPlace } = await import("./places-db");
const { places } = await import("./places");

const quebec = { city: "Quebec", country: "CA", lat: 46.8139, lon: -71.2082 };
let db: InstanceType<typeof DatabaseSync>;
let asked: { url: string; token: string | null }[];
let broken: "" | "down" | "refuses";

beforeEach(() => {
  db = new DatabaseSync(":memory:");
  asked = [];
  broken = "";
  forget();
  process.env.TURSO_DATABASE_URL = "libsql://places.example.test";
  process.env.TURSO_AUTH_TOKEN = "a-test-token";
  console.error = () => {};
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    asked.push({ url, token: new Headers(init.headers).get("authorization") });
    if (broken === "down") throw new Error("no answer");
    const { requests } = JSON.parse(init.body as string) as { requests: { type: string; stmt: { sql: string; args?: { value: string | number }[] } }[] };
    const results = requests.map((r) => {
      if (r.type === "close") return { type: "ok", response: { type: "close" } };
      if (broken === "refuses") return { type: "error", error: { message: "no" } };
      const rows = db.prepare(r.stmt.sql).all(...(r.stmt.args ?? []).map((a) => a.value)) as Record<string, string | number>[];
      return { type: "ok", response: { type: "execute", result: { rows: rows.map((row) => Object.values(row).map((value) => ({ type: typeof value === "string" ? "text" : "float", value }))) } } };
    });
    return Response.json({ results });
  }) as typeof fetch;
});

test("a new city is kept once, roughly, and everybody sees it", async () => {
  await keepPlace(quebec);
  await keepPlace(quebec);
  const list = await everyPlace();
  assert.deepEqual(list.at(-1), { city: "Quebec", country: "CA", lat: 46.8, lon: -71.2 });
  assert.equal(list.length, places.length + 1);
  assert.deepEqual(asked[0], { url: "https://places.example.test/v2/pipeline", token: "Bearer a-test-token" });
});

test("nothing is kept beside the city: no day, no address, no count", async () => {
  await keepPlace(quebec);
  const columns = db.prepare("select name from pragma_table_info('places')").all() as { name: string }[];
  assert.deepEqual(columns.map((c) => c.name), ["city", "country", "lat", "lon"]);
});

test("a city's name is only ever a value", async () => {
  const odd = { ...quebec, city: "x', 'y', 0, 0); drop table places; --" };
  await keepPlace(odd);
  await keepPlace(quebec);
  assert.deepEqual((await everyPlace()).slice(places.length).map((p) => p.city).sort(), ["Quebec", odd.city].sort());
});

test("a city of the list, or one without a country, asks for nothing to be written", async () => {
  await keepPlace(places[0]);
  await keepPlace({ ...quebec, country: "" });
  assert.equal(asked.length, 1);
});

test("many looks in a row are one question", async () => {
  for (let i = 0; i < 50; i++) await everyPlace(1_000_000 + i);
  assert.equal(asked.length, 1);
  await everyPlace(1_020_000);
  assert.equal(asked.length, 2);
});

test("without a database, or with one that fails, the map is there all the same", async () => {
  for (const how of ["down", "refuses"] as const) {
    broken = how;
    forget();
    await keepPlace(quebec);
    assert.deepEqual(await everyPlace(), places);
  }
  asked = [];
  delete process.env.TURSO_AUTH_TOKEN;
  await keepPlace(quebec);
  assert.deepEqual(await everyPlace(), places);
  assert.equal(asked.length, 0);
});

test("a failure keeps the last list", async () => {
  await keepPlace(quebec);
  await everyPlace(1_000_000);
  broken = "down";
  assert.equal((await everyPlace(1_020_000)).length, places.length + 1);
});
