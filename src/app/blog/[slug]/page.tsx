import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { HomeMotion } from "@/components/home/motion";
import { articles, dayText } from "@/lib/blog";
import { renderMarkdown } from "@/lib/markdown";
import { articleImage } from "@/lib/share";

// Made with the site: an address that isn't an article's is a 404.
export const dynamicParams = false;

export const generateStaticParams = async () => (await articles()).map((a) => ({ slug: a.slug }));

const find = async (slug: string) => (await articles()).find((a) => a.slug === slug);

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const a = await find((await params).slug);
  if (!a) return {};
  return { title: a.title, description: a.summary, robots: { index: false }, openGraph: { type: "article", siteName: "BinX", locale: "en", url: `/blog/${a.slug}`, title: a.title, description: a.summary, publishedTime: a.day, images: [articleImage(a.slug, a.title)] } };
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const a = await find((await params).slug);
  if (!a) notFound();
  const html = await renderMarkdown(a.body, `blog/${a.slug}.md`);
  return (
    <main id="main" className="home">
      <HomeMotion />
      <article className="home-wrap home-reading pt-28 pb-24">
        <div className="mx-auto max-w-2xl">
          <p className="text-muted-foreground text-sm">
            <Link href="/blog" className="hover:text-foreground">
              Blog
            </Link>{" "}
            / <time dateTime={a.day}>{dayText(a.day)}</time> · {a.minutes} min
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{a.title}</h1>
          <p className="text-muted-foreground mt-4 text-lg">{a.summary}</p>
          <div className="prose-binx mt-10" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </article>
    </main>
  );
}
