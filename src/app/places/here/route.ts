import { here } from "@/lib/places";

// Answered for each visitor, and kept by nobody: not here, not by a browser or a proxy.
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const place = here(req.headers);
  // While we work on the site no host tells us: an example shows what it looks like.
  const example = process.env.NODE_ENV === "development" ? { city: "Montreal", country: "CA", lat: 45.5, lon: -73.57 } : null;
  return Response.json(place ?? example, { headers: { "cache-control": "private, no-store" } });
}
