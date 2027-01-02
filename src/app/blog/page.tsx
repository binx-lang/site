import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { articles, dayText } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "News and articles about the BinX language.",
  // Not linked from the site yet: search engines leave it out too.
  robots: { index: false },
  alternates: { types: { "application/rss+xml": "/blog/feed.xml" } },
};

export default async function BlogPage() {
  return (
    <main id="main" className="home">
      <HomeMotion />
      <PageHero eyebrow="Blog" title="What's new." lede="News about BinX, how it works inside, and what we learn while we build it." />
      <div className="home-wrap home-reading pb-24">
        <ul className="mx-auto max-w-2xl divide-y border-y">
          {(await articles()).map((a) => (
            <li key={a.slug}>
              <Link href={`/blog/${a.slug}`} className="group block py-8">
                <p className="text-muted-foreground text-sm">
                  <time dateTime={a.day}>{dayText(a.day)}</time> · {a.minutes} min
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight group-hover:underline underline-offset-4">{a.title}</h2>
                <p className="text-muted-foreground mt-2">{a.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-sm">
          Do you use a news reader? Follow <a href="/blog/feed.xml" className="text-foreground underline underline-offset-2">the feed</a>.
        </p>
      </div>
    </main>
  );
}
