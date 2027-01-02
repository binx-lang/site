import { everyPlace } from "@/lib/places-db";

export const dynamic = "force-dynamic";

/** Every city of the map. The host keeps the answer for ten seconds, so a thousand
    people with the map open ask the database as often as one. */
export async function GET() {
  return Response.json(await everyPlace(), { headers: { "cache-control": "public, max-age=0, s-maxage=10, stale-while-revalidate=30" } });
}
