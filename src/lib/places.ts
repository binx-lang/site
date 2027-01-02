import LAND from "./land.json";
import PLACES from "./places.json";

/*
  The map of /places. Its dots are the cities of the database (places-db.ts) and those
  of places.json, seen before there was one: a name and where it is, and nothing about
  who was there or when. A visitor's city is what the host says of the connection.
*/

export type Place = { city: string; country: string; lat: number; lon: number };

export const places: Place[] = PLACES;

// scripts/land-dots.py draws the land with the same numbers.
export const WIDTH = 1000;
const NORTH = 84;
const SOUTH = -57;
const PER_LAT = 3.3;
export const HEIGHT = (NORTH - SOUTH) * PER_LAT;

/** Where a place is on the map. */
export function spot({ lat, lon }: { lat: number; lon: number }) {
  const y = (NORTH - Math.min(NORTH, Math.max(SOUTH, lat))) * PER_LAT;
  return { x: Math.round(((lon + 180) / 360) * WIDTH * 10) / 10, y: Math.round(y * 10) / 10 };
}

const names = new Intl.DisplayNames(["en"], { type: "region" });

/** "Montréal, Canada"; the city alone when its country isn't known. */
export function label({ city, country }: { city: string; country: string }) {
  if (!/^[A-Z]{2}$/.test(country)) return city;
  const name = names.of(country);
  return name && name !== country ? `${city}, ${name}` : city;
}

/** The place whose dot is nearest to a point of the map, when one is within `reach`.
    Of two at the same distance, the first. */
export function nearest<P extends { lat: number; lon: number }>(list: P[], at: { x: number; y: number }, reach: number): P | null {
  let found: P | null = null;
  let best = reach;
  for (const p of list) {
    const { x, y } = spot(p);
    const far = Math.hypot(x - at.x, y - at.y);
    if (far < best || (!found && far === best)) [found, best] = [p, far];
  }
  return found;
}

/** The land, as one path of dots: each a line of no length with round ends. */
export const landPath = () =>
  LAND.rows.map((row, r) => row.map((c) => `M${(c + 0.5) * LAND.step} ${(r + 0.5) * LAND.step}h0`).join("")).join("");

/** The visitor's place, from the headers that the host adds to a request (Vercel's
    names), or null: another host, or a connection that it knows nothing about. */
export function here(headers: Headers): Place | null {
  const text = (name: string) => headers.get(`x-vercel-ip-${name}`) ?? "";
  let city: string;
  try {
    city = decodeURIComponent(text("city")).trim();
  } catch {
    return null;
  }
  const [lat, lon] = [text("latitude"), text("longitude")].map((n) => (n.trim() === "" ? NaN : Number(n)));
  if (!city || city.length > 100 || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return null;
  return { city, country: text("country"), lat, lon };
}

/** Is there a dot of the list within about 50 km? */
export function isNew(p: Place, list: Place[] = places) {
  const rad = Math.PI / 180;
  return !list.some((q) => Math.hypot(p.lat - q.lat, (p.lon - q.lon) * Math.cos(p.lat * rad)) * 111 < 50);
}

export const countries = (list: Place[] = places) => new Set(list.map((p) => p.country)).size;
