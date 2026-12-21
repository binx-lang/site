import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { LogoMark } from "@/components/logo";

export const metadata: Metadata = { title: "About", description: "Why BinX exists, and the cat behind the name." };

const PHOTOS = [
  { what: "A hot-air balloon at sunrise, Cappadocia", url: "https://unsplash.com/photos/r7bPZD7wRzg", by: "Dana Andreea Gheorghe", by_url: "https://unsplash.com/@dana_andreea" },
  { what: "A Raspberry Pi board, up close", url: "https://unsplash.com/photos/bN5XdU-bap4", by: "Chris Ried", by_url: "https://unsplash.com/@cdr6934" },
  { what: "A lighthouse under a night sky filled with stars", url: "https://unsplash.com/photos/VsPsf4F5Pi0", by: "Nathan Jennings", by_url: "https://unsplash.com/@nathjennings_" },
  { what: "The Old Sligachan Bridge, Isle of Skye", url: "https://unsplash.com/photos/8Gv9G88n4GM", by: "Johnny Briggs", by_url: "https://unsplash.com/@johnnyboylee" },
  { what: "Hands typing on a laptop keyboard", url: "https://unsplash.com/photos/VSC7cKE9qj4", by: "Zulfugar Karimov", by_url: "https://unsplash.com/@zulfugarkarimov" },
];

export default function AboutPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6 sm:py-20">
      <LogoMark className="size-14" />
      <h1 className="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">About BinX</h1>

      <div className="prose-binx mt-8">
        <h2 id="the-cat">The cat behind the name</h2>
        <p>
          In the 90s, a kid watched a film with a black cat called Binx (the film was released as <em>Abracadabra</em> in some countries, and as{" "}
          <em>Hocus Pocus</em> in English). The cat stuck. For years afterwards, that kid had an imaginary cat named Binx.
        </p>
        <p>
          Decades later, that kid, now a developer, started writing it as <strong>BinX</strong>, with a capital X, just to make it a little more fun. When it was
          time to name a programming language, the name was already there. And since every language seems to pick an animal, BinX&apos;s is a cat.
        </p>

        <h2 id="why">Why BinX exists</h2>
        <p>
          Its creator started programming more than 20 years ago with Visual Basic, and has spent most of the years since writing PHP. Both are easy to read and quick
          to write. But PHP code is slow next to compiled languages, and both let whole kinds of bugs through: null errors, loose comparisons, silent type juggling.
        </p>
        <p>The languages that fix this, like Rust, ask a lot in return. BinX is an attempt at all of it at once:</p>
        <ul>
          <li>
            <strong>Simple</strong>, like the languages people start with.
          </li>
          <li>
            <strong>Safe</strong> by default: no null, no memory corruption, no silent overflow, and one crash never takes down the rest.
          </li>
          <li>
            <strong>Fast</strong> and light on memory, competing with C and Rust.
          </li>
          <li>
            <strong>Concurrent</strong>, with millions of processes in the style of Erlang, without async/await.
          </li>
        </ul>

        <h2 id="status">Where it is today</h2>
        <p>
          BinX is young and in active development. It runs on macOS (Apple Silicon) and on Linux, on ARM and on Intel/AMD (x86-64), has a package manager, and already beats Rust, Go, Erlang and Elixir on our
          web-server and million-process benchmarks. It has HTTPS built in and a PostgreSQL driver; what comes next is on the <Link href="/roadmap">roadmap</Link>.
        </p>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/playground" className="bg-primary text-primary-foreground inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-medium">
          Try BinX <ArrowRight className="size-4" />
        </Link>
        <Link href="/ideas" className="hover:bg-muted inline-flex h-11 items-center rounded-xl border px-5 text-sm font-medium">
          Share an idea
        </Link>
      </div>

      {/* The home page's photos (public/images/CREDITS.md lists the same, with their files). */}
      <div className="prose-binx mt-16">
        <h2 id="photos">Photos</h2>
        <p>The photos on the home page come from Unsplash. Thank you to:</p>
        <ul>
          {PHOTOS.map((p) => (
            <li key={p.url}>
              <a href={p.url} target="_blank" rel="noreferrer">
                {p.what}
              </a>
              , by{" "}
              <a href={p.by_url} target="_blank" rel="noreferrer">
                {p.by}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
