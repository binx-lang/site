import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Banner, PageHero, stop } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { docs } from "@/lib/content";

import libraryStairs from "../../../public/images/library-stairs.webp";

export const metadata: Metadata = { title: "Documentation" };

// The first group leads the page; the others are the reference, below it.
const FIRST = "Start here";

export default async function DocsHome() {
  const all = await docs();
  const groups = [...new Set(all.map((d) => d.group))];
  const rest = groups.filter((g) => g !== FIRST);
  const inGroup = (g: string) => all.filter((d) => d.group === g);
  return (
    <main id="main" className="home">
      <HomeMotion />

      <PageHero
        eyebrow="Documentation"
        title="Everything about BinX."
        lede={
          <>
            Installing it, the language, the standard library, concurrency, safety and the command line, all in one place. Press{" "}
            <kbd className="rounded border px-1.5 font-mono text-sm">/</kbd> to search.
          </>
        }
        actions={
          <>
            <Link href="/docs/getting-started" className="home-button home-button-primary">
              Get started
            </Link>
            <Link href="/docs/language" className="home-button">
              The language reference
            </Link>
          </>
        }
      >
        <div className="home-wrap">
          <figure className="home-photo-zoom home-in" style={{ "--d": "320ms" } as React.CSSProperties}>
            <div className="home-photo-frame">
              <Image
                src={libraryStairs}
                alt="A bright library: floors of white shelves full of books, joined by white stairs."
                sizes="(min-width: 1152px) 72rem, 100vw"
                placeholder="blur"
                priority
              />
            </div>
            <figcaption>Every guide on its shelf, and a search that finds the page you need.</figcaption>
          </figure>
        </div>
      </PageHero>

      {/* ============================================================ start here */}
      <section className="home-section" aria-labelledby="start-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="start-title" className="home-title">
              {stop("Start here.")}
            </h2>
            <p className="home-sub">New to BinX? These four take you from nothing installed to knowing what to build with it.</p>
          </header>
          <div className="home-cards">
            {inGroup(FIRST).map((d) => (
              <Link key={d.slug} href={`/docs/${d.slug}`} className="home-card" data-reveal="">
                <h3>{d.doc.title}</h3>
                <p className="line-clamp-3">{d.doc.summary}</p>
                <span className="home-card-more">Read</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ reference */}
      <section className="home-section home-band" aria-labelledby="reference-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="reference-title" className="home-title">
              {stop("The whole reference.")}
            </h2>
            <p className="home-sub">The language, the tools around it, the specification, and how to work on BinX itself.</p>
          </header>
          {rest.map((g) => (
            <div key={g} className="mt-16" data-reveal="">
              <h3 className="home-h3">{g}</h3>
              <div className="home-cards home-cards-3 mt-6">
                {inGroup(g).map((d) => (
                  <Link key={d.slug} href={`/docs/${d.slug}`} className="home-card">
                    <h4 className="text-lg font-semibold tracking-tight">{d.doc.title}</h4>
                    <p className="line-clamp-3">{d.doc.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <Banner
            title="Rather try it first?"
            text="The playground checks your code as you type and runs it in your browser, with examples from web servers to DNA. Nothing to install."
            href="/playground"
            action="Open the playground"
          />
        </div>
      </section>
    </main>
  );
}
