import { articles, feed } from "@/lib/blog";
import { SITE_DOMAIN } from "@/lib/site";

export const dynamic = "force-static";

export async function GET() {
  return new Response(feed(await articles(), `https://${SITE_DOMAIN}`), { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
