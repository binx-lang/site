import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// @ts-expect-error newer than the types this project has
import { registerHooks } from "node:module";
import { test } from "node:test";

// The site's files import each other without ".ts", and JSON without saying so.
registerHooks({
  resolve: (name: string, context: unknown, next: (name: string, context: unknown) => unknown) => next(/^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
  load: (url: string, context: object, next: (url: string, context: object) => unknown) =>
    url.endsWith(".json") ? { format: "module", shortCircuit: true, source: `export default ${readFileSync(new URL(url), "utf8")}` } : next(url, context),
});
const { HEIGHT, WIDTH, countries, here, isNew, label, landPath, places, spot, under } = await import("./places");

const from = (city: string, latitude: string, longitude: string) =>
  here(new Headers({ "x-vercel-ip-city": city, "x-vercel-ip-country": "CA", "x-vercel-ip-latitude": latitude, "x-vercel-ip-longitude": longitude }));

test("a visitor's place comes from the host's headers", () => {
  assert.deepEqual(from("Trois-Rivi%C3%A8res", "46.35", "-72.55"), { city: "Trois-Rivières", country: "CA", lat: 46.35, lon: -72.55 });
  assert.deepEqual(from("Null%20Island", "0", "0")?.lat, 0);
});

test("without them, or with odd ones, there's no place", () => {
  assert.equal(here(new Headers()), null);
  assert.equal(from("Laval", "", "-73.7"), null);
  assert.equal(from("Laval", "north", "-73.7"), null);
  assert.equal(from("Laval", "91", "-73.7"), null);
  assert.equal(from("%E0%A4%A", "45", "-73"), null);
  assert.equal(from("x".repeat(101), "45", "-73"), null);
});

test("a place near one of the list isn't new", () => {
  const montreal = [{ city: "Montreal", country: "CA", lat: 45.5, lon: -73.57 }];
  assert.ok(!isNew({ city: "Laval", country: "CA", lat: 45.58, lon: -73.75 }, montreal));
  assert.ok(isNew({ city: "Quebec", country: "CA", lat: 46.81, lon: -71.21 }, montreal));
  assert.equal(countries(montreal), 1);
});

test("every place of the list is inside the map, and written once", () => {
  for (const p of places) {
    const { x, y } = spot(p);
    assert.ok(p.city && /^[A-Z]{2}$/.test(p.country) && x >= 0 && x <= WIDTH && y >= 0 && y <= HEIGHT, p.city);
  }
  assert.equal(new Set(places.map((p) => `${p.city}, ${p.country}`)).size, places.length);
  assert.ok(landPath().length > 10_000);
});

test("a dot's name is its city and its country", () => {
  assert.equal(label({ city: "Montréal", country: "CA" }), "Montréal, Canada");
  assert.equal(label({ city: "Lisbon", country: "PT" }), "Lisbon, Portugal");
  // Nothing known, or nothing that is a country: the city alone, and no mistake.
  for (const country of ["", "QX", "ca", "CAN", "<b>"]) assert.equal(label({ city: "Laval", country }), "Laval");
});

test("the dot under the mouse says the names of all its cities", () => {
  const city = (city: string, lat: number, lon: number, country = "CA") => ({ city, country, lat, lon });
  const [montreal, laval, quebec] = [city("Montréal", 45.5, -73.6), city("Laval", 45.6, -73.7), city("Québec", 46.8, -71.2)];
  const all = [quebec, laval, montreal];
  const names = (list: typeof all, at: { lat: number; lon: number }, reach = 20, together = 5) => under(list, spot(at), reach, together).map((p) => p.city);
  assert.deepEqual(names(all, montreal), ["Montréal", "Laval"]);
  assert.deepEqual(names(all, laval), ["Laval", "Montréal"]);
  // Another dot, though it's within reach of the mouse.
  assert.deepEqual(names(all, quebec), ["Québec"]);
  // On a phone the three are one dot.
  assert.deepEqual(names(all, montreal, 76, 12), ["Montréal", "Laval", "Québec"]);
  // One's own dot, and a name without its accent, are the same city. Another country's isn't.
  assert.deepEqual(names([{ ...montreal }, city("Montreal", 45.5, -73.6), city("Montréal", 45.5, -73.6, "FR")], montreal), ["Montréal", "Montréal"]);
  const { x, y } = spot(montreal);
  assert.equal(under([montreal], { x: x - 5, y }, 5.01, 5).length, 1);
  assert.equal(under([montreal], { x: x - 6, y }, 5, 5).length, 0);
  assert.deepEqual(under([], { x, y }, 20, 5), []);
});
