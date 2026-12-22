import { llmsFull } from "@/lib/llms";

// Built once with the site. Links point at the address it's deployed to (Vercel tells the build), else stay relative.
export const dynamic = "force-static";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = host ? `https://${host}` : "";

export function GET() {
  return new Response(llmsFull(origin), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
