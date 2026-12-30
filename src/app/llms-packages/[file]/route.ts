import { llmsPackage, packageNames } from "@/lib/llms";

// One page per official package, /llms-packages/cache.txt, built once with the site.
export const dynamic = "force-static";
export const dynamicParams = false;

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = host ? `https://${host}` : "";

export function generateStaticParams() {
  return packageNames.map((name) => ({ file: `${name}.txt` }));
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const page = llmsPackage(origin, (await params).file.replace(/\.txt$/, ""));
  return new Response(page ?? "no such package\n", { status: page ? 200 : 404, headers: { "content-type": "text/plain; charset=utf-8" } });
}
