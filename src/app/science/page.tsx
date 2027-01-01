import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Banner, Bars, PageHero, stop } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";

import { REPO } from "@/lib/content";
import { EXAMPLES } from "@/lib/examples";
import { highlight } from "@/lib/markdown";

import microscopeCells from "../../../public/images/microscope-cells.webp";

export const metadata: Metadata = {
  title: "Science",
  description: "BinX for research: DNA, epidemiology, simulations. Code a researcher can read, at the speed research needs, and safe.",
};

const WHY = [
  {
    title: "The readable version is the fast one",
    text: "The code you write to explore an idea is the code that runs on all the data: nobody has to rewrite it later. BinX compiles to native code, and number-crunching goes through LLVM, one of the best optimizers there is.",
  },
  {
    title: "Wrong answers can't hide",
    text: "An overflow, or a read past the end of an array, can silently produce results that look right. BinX stops at the exact line instead, so a bug can't end up in a paper.",
  },
  {
    title: "Every core, without threads",
    text: "Millions of reads, thousands of simulations: give each its own process. They spread over all CPU cores, share nothing (no data races), and a bad record stops only its own process, not a run that has gone on for hours.",
  },
  {
    title: "One file to share",
    text: "A BinX program builds into a single small executable with nothing to install: no environment, no dependency conflicts. Colleagues run exactly what you ran.",
  },
];

interface Showcase {
  id: (typeof EXAMPLES)[number]["id"];
  field: string;
  title: string;
  text: string;
}

const SHOWCASES: Showcase[] = [
  {
    id: "dna-basics",
    field: "Genomics",
    title: "DNA basics",
    text: "Base counts, GC content, the reverse complement, transcription to RNA, translation into a protein with the genetic code, and finding a motif.",
  },
  {
    id: "dna-kmers",
    field: "Genomics",
    title: "Sequencing quality control",
    text: "Counts every 8-letter substring (k-mer) across 4,000 reads, split over 8 processes, packing each k-mer into a number the way real tools do. The over-represented k-mers spell out the Illumina adapter planted in one read in five: the contamination check FastQC runs.",
  },
  {
    id: "dna-align",
    field: "Genomics",
    title: "Sequence alignment",
    text: "Needleman-Wunsch global alignment, the dynamic-programming algorithm at the heart of comparing genes, with its traceback, and the edit distance between two sequences.",
  },
  {
    id: "epidemic",
    field: "Epidemiology",
    title: "An epidemic model (SIR)",
    text: "Susceptible, infected, recovered: four Quebec cities simulated at once, each in its own process, for 200 days. It finds each city's peak and final size (Sherbrooke's 73% is what theory predicts for its reproduction number of 1.8).",
  },
  {
    id: "monte-carlo-pi",
    field: "Statistics",
    title: "Monte Carlo methods",
    text: "Estimates pi from 2 million random points spread over 8 processes, each with its own seeded random generator, so every run gives the same result on every machine: reproducible by design.",
  },
  {
    id: "game-of-life",
    field: "Complex systems",
    title: "Cellular automata",
    text: "Conway's Game of Life on a wrapping grid: a glider travels across it. The same pattern of code runs physics grids, diffusion and agent-based models.",
  },
];

// Counting k-mers in 200 million bases (bench/dna-words in the compiler's repository).
const KMER_BENCH: [string, number, string][] = [
  ["BinX", 0.26, "all checks on"],
  ["Rust", 0.26, ""],
  ["BinX", 0.35, "--unchecked"],
  ["C", 0.35, ""],
  ["Go", 0.9, ""],
  ["Python", 48.7, ""],
];

async function load(id: Showcase["id"]) {
  const e = EXAMPLES.find((x) => x.id === id)!;
  const file = path.join(REPO, e.file);
  const [code, output] = await Promise.all([readFile(file, "utf8"), readFile(file.replace(/\.bx$/, ".out"), "utf8")]);
  return { code: await highlight(code), output: output.trimEnd(), file: e.file };
}

export default async function SciencePage() {
  const items = await Promise.all(SHOWCASES.map(async (s) => ({ ...s, ...(await load(s.id)) })));
  return (
    <main id="main" className="home">
      <HomeMotion />

      <PageHero
        eyebrow="BinX for research"
        title="Easy to read. Fast to run."
        lede="Genomics, epidemiology, statistics and simulations are mostly loops over numbers and text. That is exactly what BinX does fast, safely, and on every core."
        actions={
          <>
            <Link href="/playground?example=dna-basics" className="home-button home-button-primary">
              Run an example
            </Link>
            <Link href="#programs" className="home-button">
              See the programs
            </Link>
          </>
        }
      />

      {/* ================================================================== why */}
      <section className="home-section" aria-labelledby="why-title">
        <div className="home-wrap home-split">
          <figure className="home-square" data-reveal="">
            <Image
              src={microscopeCells}
              alt="Red blood cells, seen through the eyepiece of a microscope."
              sizes="(min-width: 1024px) 34rem, 100vw"
              placeholder="blur"
            />
          </figure>
          <div data-reveal="">
            <h2 id="why-title" className="home-title home-title-left">
              {stop("A closer look, without the wait.")}
            </h2>
            <div className="mt-10 grid gap-8">
              {WHY.map((w) => (
                <div key={w.title}>
                  <h3 className="home-h3">{w.title}</h3>
                  <p className="home-body mt-2">{w.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================= programs */}
      <section id="programs" className="home-section home-band scroll-mt-14" aria-labelledby="programs-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="programs-title" className="home-title">
              {stop("Real programs, real output.")}
            </h2>
            <p className="home-sub">Every program here is checked by BinX&apos;s test suite, output included, and runs in your browser.</p>
          </header>

          <div className="mt-16 grid gap-24">
            {items.map((s) => (
              <article key={s.id} id={s.id} className="scroll-mt-20" data-reveal="">
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <div className="max-w-2xl">
                    <p className="home-eyebrow">{s.field}</p>
                    <h3 className="home-h3 mt-2">{s.title}</h3>
                    <p className="home-body mt-3">{s.text}</p>
                  </div>
                  <Link href={`/playground?example=${s.id}`} className="home-button home-button-primary">
                    Run it in your browser
                  </Link>
                </div>
                <div className="mt-8 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
                  <figure className="home-window" aria-label={s.file}>
                    <figcaption className="home-window-bar">
                      <span className="home-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span>{s.file.split("/").pop()}</span>
                    </figcaption>
                    <div className="home-code home-code-scroll" dangerouslySetInnerHTML={{ __html: s.code }} />
                  </figure>
                  <figure className="home-terminal home-terminal-window home-output" aria-label="What it prints">
                    <figcaption className="home-window-bar">
                      <span className="home-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span>Output</span>
                    </figcaption>
                    <pre className="home-terminal-body home-code-scroll">{s.output}</pre>
                  </figure>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================= measured */}
      <section className="home-section" aria-labelledby="measured-counting-k-mers-in-200-million-bases">
        <div className="home-wrap home-split">
          <div data-reveal="">
            <h2 id="measured-counting-k-mers-in-200-million-bases" className="home-title home-title-left">
              {stop("200 million bases, a quarter of a second.")}
            </h2>
            <p className="home-sub home-sub-left">
              Counting k-mers, the core loop of sequencing quality control, written the same way in each language and run on the same Mac. Every version prints
              the same answer.
            </p>
            <p className="home-body mt-6">
              With all its safety checks on, BinX ties Rust, beats C by a quarter and plain Python by about 190 times. The checks even help: they tell the
              optimizer that values can&apos;t silently wrap around.
            </p>
          </div>
          <div className="home-number" data-reveal="">
            <Bars rows={KMER_BENCH} max={48.7} format={(v) => `${v.toFixed(2)} s`} log />
            <p className="home-number-detail">
              Seconds, lower is better; the bars are on a logarithmic scale. Source and script:{" "}
              <a href="https://github.com/binx-lang/compiler/tree/main/bench/dna-words" className="home-link" target="_blank" rel="noreferrer">
                bench/dna-words
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= what's next */}
      <section className="home-section home-band" aria-labelledby="whats-still-missing-for-real-research">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="whats-still-missing-for-real-research" className="home-title">
              {stop("Young, and growing.")}
            </h2>
            <p className="home-sub">
              Float, exact Decimal numbers, Map, bytes and bit operators, and files of any size (gzip-compressed .fastq.gz included) already work. This is what
              comes next.
            </p>
          </header>
          <div className="home-calm" data-reveal="">
            <div>
              <h3>A parallel for.</h3>
              <p>Every core in one line, and vector (SIMD) instructions where the loop allows them.</p>
            </div>
            <div>
              <h3>Alignment, BAM and VCF.</h3>
              <p>
                In the <code>bio</code> package, next to its FASTQ and FASTA readers, k-mers and qualities.
              </p>
            </div>
            <div id="packages-for-each-field">
              <h3>A package for each field.</h3>
              <p>The language stays small. Statistics, chemistry or astronomy would each be a package, compiled with your program at full speed.</p>
            </div>
          </div>
          <Banner
            title="The bio package"
            text="FASTQ and FASTA readers, plain or gzip, reverse complement, GC content, qualities and k-mers. On a million reads it is level with Rust's noodles and within 5% of C, in 35 MB."
            href="/packages"
            action="See the package"
          />
          <p className="home-close-links">
            <Link href="/roadmap">The roadmap</Link>
            <Link href="/docs/use-cases">All use cases</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
