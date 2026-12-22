import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { StoryRest, StoryTeaser } from "@/components/home/creator-story";
import { Banner, PageHero, stop } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { LogoMark } from "@/components/logo";

import blackCat from "../../../public/images/black-cat.webp";
import creator from "../../../public/images/creator.webp";

export const metadata: Metadata = { title: "About", description: "Why BinX exists, and the cat behind the name." };

const AIMS = [
  { name: "Simple.", text: "It reads like the languages people start with: fewer symbols, and a compiler that explains what it wants." },
  { name: "Safe.", text: "No null, no memory corruption, no silent overflow. And one crash never takes the rest down with it." },
  { name: "Light.", text: "One small native program, easy on memory, happy on a $5 server or a Raspberry Pi." },
  { name: "Concurrent.", text: "Millions of lightweight processes that share nothing, and no async/await to learn." },
];

const TODAY = [
  { name: "Where it runs", text: "macOS on Apple Silicon, and Linux on ARM and on Intel/AMD. A Raspberry Pi 4 is enough." },
  { name: "In the box", text: "A web server with HTTPS, SQLite, JSON, exact decimals, tests with coverage, and a formatter." },
  { name: "Packages", text: "binx add takes them from any git repository. The official ones cover PostgreSQL, MySQL, Redis, gRPC, queues and more." },
  { name: "Your editor", text: "A language server for VS Code and the others: errors as you type, completion, go to definition." },
];

// Every photo on the site (public/images/CREDITS.md lists the same, with their files).
const PHOTOS = [
  {
    what: "A Raspberry Pi board, up close",
    where: "Home",
    url: "https://unsplash.com/photos/bN5XdU-bap4",
    by: "Chris Ried",
    byUrl: "https://unsplash.com/@cdr6934",
  },
  {
    what: "A lighthouse under a night sky filled with stars",
    where: "Home",
    url: "https://unsplash.com/photos/VsPsf4F5Pi0",
    by: "Nathan Jennings",
    byUrl: "https://unsplash.com/@nathjennings_",
  },
  {
    what: "The Old Sligachan Bridge, Isle of Skye",
    where: "Home",
    url: "https://unsplash.com/photos/8Gv9G88n4GM",
    by: "Johnny Briggs",
    byUrl: "https://unsplash.com/@johnnyboylee",
  },
  {
    what: "Hands typing on a laptop keyboard",
    where: "Home",
    url: "https://unsplash.com/photos/VSC7cKE9qj4",
    by: "Zulfugar Karimov",
    byUrl: "https://unsplash.com/@zulfugarkarimov",
  },
  {
    what: "A black cat with bright green eyes",
    where: "About",
    url: "https://unsplash.com/photos/0FQneB1VjaM",
    by: "Hannah Troupe",
    byUrl: "https://unsplash.com/@htroupe",
  },
  {
    what: "Hand tools on a wooden workshop wall",
    where: "Packages",
    url: "https://unsplash.com/photos/t5YUoHW6zRo",
    by: "Barn Images",
    byUrl: "https://unsplash.com/@barnimages",
  },
  {
    what: "Red blood cells under a microscope",
    where: "Science",
    url: "https://unsplash.com/photos/p_v9fjRxUR8",
    by: "ThisisEngineering",
    byUrl: "https://unsplash.com/@thisisengineering",
  },
  {
    what: "A winding road through an autumn forest",
    where: "Roadmap",
    url: "https://unsplash.com/photos/wxDoZRigMxE",
    by: "Jacob Kiesow",
    byUrl: "https://unsplash.com/@narrowedge",
  },
  {
    what: "A library of white shelves and stairs",
    where: "Docs",
    url: "https://unsplash.com/photos/UhHgBUiUIHc",
    by: "Leif Christoph Gottwald",
    byUrl: "https://unsplash.com/@project2204",
  },
  {
    what: "A young seedling growing from dark soil",
    where: "Getting started",
    url: "https://unsplash.com/photos/4KnaYSLHnAI",
    by: "Pranav Gavali",
    byUrl: "https://unsplash.com/@lensart28",
  },
];

export default function AboutPage() {
  return (
    <main id="main" className="home">
      <HomeMotion />

      <PageHero eyebrow="About" title="Why BinX exists." lede="A PHP developer who loves his craft, a small machine, and a black cat named Binx." />

      {/* ================================================================ story */}
      <section className="home-story" aria-labelledby="story-title">
        <div className="home-wrap home-story-grid">
          <figure className="home-story-photo home-story-creator">
            <Image src={creator} alt="The creator of BinX" placeholder="blur" unoptimized />
          </figure>
          <div>
            <h2 id="story-title" className="sr-only">
              The story, in its creator&apos;s words
            </h2>
            <div className="home-story-whole">
              <StoryTeaser />
              <StoryRest />
            </div>
            <p className="home-signature">
              <LogoMark className="size-6" playful={false} />
              Why BinX exists, in its creator&apos;s words.
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================= cat */}
      <section className="home-calm-section" aria-labelledby="cat-title">
        <figure className="home-bleed">
          <Image src={blackCat} alt="A black cat in the dark, its green eyes bright." sizes="100vw" placeholder="blur" />
        </figure>
        <div className="home-wrap home-section-after">
          <header className="home-head" data-reveal="">
            <h2 id="cat-title" className="home-title">
              {stop("The cat behind the name.")}
            </h2>
            <p className="home-sub">
              In the 90s, a kid watched a film with a black cat called Binx (it was released as <em>Abracadabra</em> in some countries, and as{" "}
              <em>Hocus Pocus</em> in English). The cat stuck. For years afterwards, that kid had an imaginary cat named Binx.
            </p>
            <p className="home-sub">
              Decades later, that kid, now a developer, started writing it as <strong className="text-foreground">BinX</strong>, with a capital X, just to make
              it a little more fun. When it was time to name a programming language, the name was already there. And since every language seems to pick an
              animal, BinX&apos;s is a cat.
            </p>
          </header>
        </div>
      </section>

      {/* ================================================================ aims */}
      <section className="home-section" aria-labelledby="aims-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="aims-title" className="home-title">
              {stop("All of it, at once.")}
            </h2>
            <p className="home-sub">Easy languages tend to be heavy, and light ones tend to be hard. BinX tries not to make you choose.</p>
          </header>
          <div className="home-calm home-calm-4" data-reveal="">
            {AIMS.map((a) => (
              <div key={a.name}>
                <h3>{a.name}</h3>
                <p>{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================================== today */}
      <section className="home-section home-band" aria-labelledby="today-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="today-title" className="home-title">
              {stop("Where it is today.")}
            </h2>
            <p className="home-sub">BinX is young and in active development, and already does real work.</p>
          </header>
          <dl className="home-specs mt-14" data-reveal="">
            {TODAY.map((t) => (
              <div key={t.name}>
                <dt>{t.name}</dt>
                <dd>{t.text}</dd>
              </div>
            ))}
          </dl>
          <Banner
            title="What comes next"
            text="Windows, smaller devices, a parallel for, and the packages people ask for: what's done, what's being built, and what's planned."
            href="/roadmap"
            action="See the roadmap"
          />
        </div>
      </section>

      {/* ============================================================== closing */}
      <section className="home-close" aria-labelledby="close-title">
        <div className="home-wrap text-center" data-reveal="">
          <LogoMark className="home-cat" />
          <h2 id="close-title" className="home-title mt-10">
            {stop("Come say hello.")}
          </h2>
          <p className="home-sub">Write your first program in the browser, or tell us what you would build with BinX.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/playground" className="home-button home-button-primary">
              Try BinX
            </Link>
            <Link href="/ideas" className="home-button">
              Share an idea
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================== credits */}
      <section className="border-t pt-12 pb-20" aria-labelledby="photos">
        <div className="home-wrap">
          <h2 id="photos" className="home-h3">
            Photos
          </h2>
          <p className="home-body mt-2">
            The photo of the creator is their own. Every other photo on the site comes from{" "}
            <a href="https://unsplash.com" className="home-link" target="_blank" rel="noreferrer">
              Unsplash
            </a>
            . Thank you to:
          </p>
          <ul className="home-credits">
            {PHOTOS.map((p) => (
              <li key={p.url}>
                {p.where}:{" "}
                <a href={p.url} target="_blank" rel="noreferrer">
                  {p.what}
                </a>
                , by{" "}
                <a href={p.byUrl} target="_blank" rel="noreferrer">
                  {p.by}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
