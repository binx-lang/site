import { siteIndex } from "@/lib/site-index";

// Every section of the docs and of the site's other pages, in full, for the
// search (the docs sidebar keeps the docs; the command palette, everything) (loaded by the browser
// the first time someone searches). Built once, with the site.
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await siteIndex());
}
