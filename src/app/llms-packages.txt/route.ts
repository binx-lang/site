import { llmsPackages } from "@/lib/llms";

// Built once with the site, like /llms-full.txt.
export const dynamic = "force-static";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = host ? `https://${host}` : "";

export function GET() {
  return new Response(llmsPackages(origin), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
