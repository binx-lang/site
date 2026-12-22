import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DocArticle } from "@/components/docs/doc-article";
import { PageHero } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { type Exchange, Terminal } from "@/components/home/terminal";
import { docBySlug, docs } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

import seedling from "../../../../public/images/seedling.webp";

const SLUG = "getting-started";

export async function generateMetadata(): Promise<Metadata> {
  const found = await docBySlug(SLUG);
  return found ? { title: found.doc.title, description: found.doc.summary } : {};
}

// The first ten minutes, copied from a real run (the test timings left out).
const FIRST: Exchange[] = [
  { cmd: "binx run hello.bx", out: ["Hello, world!"] },
  { cmd: "binx new web shop", out: ["created shop/: a web server with routes, JSON and tests"], plain: true },
  { cmd: "cd shop && binx test", out: ["✓ home says bonjour", "✓ health", "✓ unknown pages are 404", "3 passed"], plain: true },
];

/** The guide's own page: a welcome above it, then the guide, as in the docs. */
export default async function GettingStartedPage() {
  const found = await docBySlug(SLUG);
  if (!found) notFound();
  const all = await docs();
  const i = all.findIndex((d) => d.slug === SLUG);
  const page = (k: number) => (all[k] ? { href: `/docs/${all[k].slug}`, title: all[k].doc.title } : undefined);
  const html = await renderMarkdown(found.doc.body, found.file);
  return (
    <main id="main" className="home">
      <HomeMotion />

      <PageHero
        eyebrow="Getting started"
        title="Hello, BinX."
        lede="Build the compiler, write your first program, and start a real project with its tests. It all starts small."
        actions={
          <>
            <Link href="#building-the-compiler" className="home-button home-button-primary">
              Install BinX
            </Link>
            <Link href="/playground" className="home-button">
              Try it in your browser first
            </Link>
          </>
        }
      >
        <div className="home-wrap">
          <div className="home-ai-scene home-start-scene home-in" style={{ "--d": "320ms" } as React.CSSProperties}>
            <Image
              src={seedling}
              alt="A young seedling, two leaves open, growing from dark soil."
              sizes="(min-width: 1152px) 56rem, 100vw"
              placeholder="blur"
              priority
            />
            <Terminal exchanges={FIRST} label="Your first ten minutes" title="Terminal" />
          </div>
        </div>
      </PageHero>

      <div className="home-wrap home-reading">
        <DocArticle
          eyebrow={
            <Link href="/docs" className="hover:text-foreground">
              Docs
            </Link>
          }
          title={found.doc.title}
          html={html}
          headings={found.doc.headings}
          source={found.file}
          minutes={Math.max(1, Math.round(found.doc.words / 230))}
          prev={page(i - 1)}
          next={page(i + 1)}
          hideTitle
        />
      </div>
    </main>
  );
}
