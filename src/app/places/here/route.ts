import { here } from "@/lib/places";
import { countVisit } from "@/lib/places-db";

export const dynamic = "force-dynamic";

/** The visitor's own city. Asking keeps nothing. */
export function GET(req: Request) {
  const place = here(req.headers);
  // While we work on the site no host tells us: an example shows what it looks like.
  const example = process.env.NODE_ENV === "development" ? { city: "Montreal", country: "CA", lat: 45.5, lon: -73.57 } : null;
  return Response.json(place ?? example, { headers: { "cache-control": "private, no-store" } });
}

/** Counts a visit from the visitor's city, and puts it on the map. Sent by our own pages, and only when the visitor's
    visits are counted (lib/statistics.ts). The city comes from the host, never from
    what was sent. */
export async function POST(req: Request) {
  const place = here(req.headers);
  if (place && req.headers.get("sec-fetch-site") === "same-origin") await countVisit(place);
  return new Response(null, { status: 204 });
}
