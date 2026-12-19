import { readFile } from "node:fs/promises";
import path from "node:path";

import { ArrowRight, Cpu, Dna, FlaskConical, Layers, ShieldCheck, Share2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { REPO } from "@/lib/content";
import { EXAMPLES } from "@/lib/examples";
import { highlight } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "Science",
  description: "BinX for research: DNA, epidemiology, simulations. As readable as Python, as fast as C, and safe.",
};

const WHY = [
  {
    icon: Cpu,
    title: "C speed, Python readability",
    text: "Scientists write the slow part in Python and wait for someone to rewrite it in C. BinX code is the fast version: it compiles to native code, and number-crunching goes through LLVM, the optimizer behind C and Rust.",
  },
  {
    icon: ShieldCheck,
    title: "Wrong answers can't hide",
    text: "In C, an overflow or a read past the end of an array silently produces results that look right. BinX stops at the exact line instead, so a bug can't end up in a paper.",
  },
  {
    icon: Layers,
    title: "Every core, without threads",
    text: "Millions of reads, thousands of simulations: give each its own process. They spread over all CPU cores, share nothing (no data races), and a bad record stops only its own process, not a run that has gone on for hours.",
  },
  {
    icon: Share2,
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

const KMER_BENCH = [
  { name: "BinX (all checks on)", seconds: 0.26, binx: true },
  { name: "Rust", seconds: 0.26, binx: false },
  { name: "BinX --unchecked", seconds: 0.35, binx: true },
  { name: "C", seconds: 0.35, binx: false },
  { name: "Go", seconds: 0.9, binx: false },
  { name: "Python", seconds: 48.7, binx: false },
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
    <main id="main" className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24">
        <p className="text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
          <FlaskConical className="size-3.5" /> BinX for research
        </p>
        <h1 className="mt-6 max-w-3xl text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
          Science code that reads like Python and runs like C.
        </h1>
        <p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-8">
          Genomics, epidemiology, statistics and simulations are mostly loops over numbers and text, run millions of times. That is exactly what BinX does fast,
          safely and on every core. Every program on this page is real: its output is checked by BinX&apos;s test suite, and you can run it in your browser.
        </p>
      </section>

      <section className="border-y">
        <div className="mx-auto grid w-full max-w-6xl gap-px px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {WHY.map((w) => (
            <div key={w.title} className="py-10 sm:px-6 lg:first:ps-0">
              <w.icon className="text-brand size-5" />
              <h2 className="mt-4 font-semibold">{w.title}</h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl space-y-20 px-4 py-20 sm:px-6">
        {items.map((s) => (
          <article key={s.id} id={s.id} className="scroll-mt-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-3xl">
                <p className="text-brand flex items-center gap-1.5 text-xs font-medium tracking-wide uppercase">
                  {s.field === "Genomics" && <Dna className="size-3.5" />}
                  {s.field}
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">{s.title}</h2>
                <p className="text-muted-foreground mt-3 leading-7">{s.text}</p>
              </div>
              <Link
                href={`/playground?example=${s.id}`}
                className="bg-primary text-primary-foreground inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-medium"
              >
                Run it in your browser <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
              <div className="bg-code overflow-hidden rounded-2xl border">
                <p className="text-muted-foreground border-b px-4 py-2 font-mono text-xs">{s.file}</p>
                <div
                  className="max-h-[26rem] overflow-auto p-4 font-mono text-[12.5px] leading-6 [&_pre]:!bg-transparent"
                  dangerouslySetInnerHTML={{ __html: s.code }}
                />
              </div>
              <div className="flex flex-col overflow-hidden rounded-2xl border">
                <p className="text-muted-foreground border-b px-4 py-2 text-xs">Output</p>
                <pre className="flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-6">{s.output}</pre>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="border-t">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="measured-counting-k-mers-in-200-million-bases" className="text-2xl font-semibold tracking-tight">Measured: counting k-mers in 200 million bases</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              The core loop of sequencing quality control, written the same way in each language and run natively on the same Mac. Every version prints the
              same answer. With all its safety checks on, BinX ties Rust, beats C by a quarter and plain Python by about 190 times. The checks even help: they
              tell the optimizer that values can&apos;t silently wrap around.
            </p>
            <p className="text-muted-foreground mt-4 text-sm">
              Source and script: <code className="font-mono">bench/science/</code>
            </p>
          </div>
          <div className="space-y-3">
            {KMER_BENCH.map((b) => (
              <div key={b.name}>
                <div className="flex justify-between text-sm">
                  <span className={b.binx ? "font-medium" : "text-muted-foreground"}>{b.name}</span>
                  {/* Two decimals for all, so the numbers line up: 0.90, not 0.9. */}
                  <span className="font-mono tabular-nums">{b.seconds.toFixed(2)} s</span>
                </div>
                <div className="bg-muted mt-1.5 h-2 overflow-hidden rounded-full">
                  <div
                    className={b.binx ? "bg-brand h-full rounded-full" : "bg-foreground/25 h-full rounded-full"}
                    style={{ width: `${Math.max(1.5, (Math.log10(b.seconds * 10) / Math.log10(48.7 * 10)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
            <p className="text-muted-foreground pt-1 text-xs">Bars on a logarithmic scale.</p>
          </div>
        </div>
      </section>

      <section className="bg-muted/40 border-t">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 id="whats-still-missing-for-real-research" className="text-2xl font-semibold tracking-tight">What&apos;s still missing for real research</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              BinX is young. <span className="text-foreground font-medium">Float</span>, exact <span className="text-foreground font-medium">Decimal</span> numbers,{" "}
              <span className="text-foreground font-medium">Map</span>, bytes and bit operators, and reading files of any size (gzip-compressed .fastq.gz
              included) already work. These come next. They&apos;re on the roadmap:
            </p>
            <ul className="text-muted-foreground mt-4 list-disc space-y-1.5 ps-5 leading-7">
              <li>
                <span className="text-foreground font-medium">A parallel for</span> over all cores in one line, and vector (SIMD) instructions
              </li>
              <li>
                <span className="text-foreground font-medium">Alignment, BAM and VCF</span> in the <code className="font-mono text-sm">bio</code> package
              </li>
            </ul>
          </div>
          <div>
            <h2 id="packages-for-each-field" className="text-2xl font-semibold tracking-tight">Packages for each field</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              The language stays small; specialized tools are packages you import only when you need them, compiled together with your program at full native
              speed. The first is <code className="font-mono text-sm">bio</code>: FASTQ and FASTA readers (plain or gzip), reverse complement, GC content,
              qualities and k-mers. On one million reads (318 MB), a checked BinX build is level with Rust&apos;s noodles library, 6% faster than Rust&apos;s standard library and within 5% of C, all in 35 MB. Packages for
              statistics, chemistry or astronomy would work the same way.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/packages" className="hover:bg-background inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium">
                The bio package
              </Link>
              <Link href="/roadmap" className="hover:bg-background inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium">
                See the roadmap
              </Link>
              <Link href="/docs/use-cases" className="hover:bg-background inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium">
                All use cases
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
