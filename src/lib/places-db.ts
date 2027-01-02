/*
  The cities of the map, kept in a small SQLite database at Turso and asked over
  HTTP, so that nothing has to be installed. One row for each city: its name, its
  country, where it is, to about ten kilometres, and how many times the site was opened
  from there. Nothing about who was there or when. The number is kept for later: no page
  shows it, and the map's list doesn't have it.

  Without the two settings (on our own computers), or when the database doesn't
  answer, the map shows the list of places.json.
*/

import { type Place, places } from "./places";

const WAIT = 3_000; // ms for the database to answer
const FRESH = 10_000; // ms that a server keeps the list before asking again
export const MOST = 20_000; // cities: more than there are, and an end all the same

type Cell = { type: string; value?: string | number };
type Answer = { results?: { type: string; response?: { result?: { rows?: Cell[][] } } }[] };

const settings = () => ({ url: (process.env.TURSO_DATABASE_URL ?? "").trim().replace(/^libsql:/, "https:"), token: (process.env.TURSO_AUTH_TOKEN ?? "").trim() });

const text = (value: string): Cell => ({ type: "text", value });
const number = (value: number) => ({ type: "float", value });

/** Runs statements in order and gives the last one's rows. */
async function run(...statements: { sql: string; args?: unknown[] }[]): Promise<Cell[][]> {
  const { url, token } = settings();
  const res = await fetch(`${url}/v2/pipeline`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ requests: [...statements.map((stmt) => ({ type: "execute", stmt })), { type: "close" }] }),
    signal: AbortSignal.timeout(WAIT),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`the places' database answered ${res.status}`);
  const results = ((await res.json()) as Answer).results ?? [];
  if (results.length < statements.length || results.some((r) => r.type !== "ok")) throw new Error("the places' database refused a statement");
  return results[statements.length - 1].response?.result?.rows ?? [];
}

const TABLE = { sql: "create table if not exists places (city text not null, country text not null, lat real not null, lon real not null, visits integer not null default 1, primary key (city, country)) without rowid" };

// "Montreal" in one list is "Montréal" in another: one city.
const key = (p: Place) => `${p.city}, ${p.country}`.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const rough = (n: number) => Math.round(n * 10) / 10;

let kept: { list: Place[]; at: number } | null = null;

/** For the tests: as if the server had just started. */
export const forget = () => void (kept = null);

/** Every city: those of places.json, and those of the database. */
export async function everyPlace(now = Date.now()): Promise<Place[]> {
  const { url, token } = settings();
  if (!url || !token) return places;
  if (kept && now - kept.at < FRESH) return kept.list;
  try {
    const rows = await run(TABLE, { sql: `select city, country, lat, lon from places limit ${MOST}` });
    const list = new Map<string, Place>();
    for (const [city, country, lat, lon] of rows) {
      const p = { city: String(city.value), country: String(country.value), lat: Number(lat.value), lon: Number(lon.value) };
      if (!list.has(key(p))) list.set(key(p), p);
    }
    // Written by hand, often without accents: the database's names win.
    for (const p of places) if (!list.has(key(p))) list.set(key(p), p);
    kept = { list: [...list.values()], at: now };
  } catch (e) {
    console.error(e instanceof Error ? e.message : "the places' database failed");
    // The last list, or the one of the file, and no new question for a while.
    kept = { list: kept?.list ?? places, at: now };
  }
  return kept.list;
}

/** Counts a visit from a city, and puts it on the map when it isn't there yet. */
export async function countVisit(p: Place): Promise<void> {
  const { url, token } = settings();
  if (!url || !token || !/^[A-Z]{2}$/.test(p.country)) return;
  try {
    await run(TABLE, {
      sql: `insert into places (city, country, lat, lon) select ?1, ?2, ?3, ?4
        where exists (select 1 from places where city = ?1 and country = ?2) or (select count(*) from places) < ${MOST}
        on conflict do update set visits = visits + 1`,
      args: [text(p.city), text(p.country), number(rough(p.lat)), number(rough(p.lon))],
    });
    // A new one is seen at once.
    if (!kept?.list.some((q) => key(q) === key(p))) kept = null;
  } catch (e) {
    console.error(e instanceof Error ? e.message : "the places' database failed");
  }
}
