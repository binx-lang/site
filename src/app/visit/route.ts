import { docs } from "@/lib/content";
import { SECTIONS } from "@/lib/site";
import { count } from "@/lib/visit";

// The pages that exist: only these are counted.
const pages = docs().then((all) => new Set(["/", "/cat", "/privacy", "/docs/getting-started", ...SECTIONS.map((s) => s.href), ...all.map((d) => `/docs/${d.slug}`)]));

/** A page was opened (see lib/visit.ts). The answer is the same whatever happened. */
export async function POST(req: Request) {
  await count(req, await pages, process.env.GA_API_SECRET);
  return new Response(null, { status: 204 });
}
