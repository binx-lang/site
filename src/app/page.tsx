import Link from "next/link";

import { Compare, type Sample } from "@/components/home/compare";
import { LogoMark } from "@/components/logo";
import { highlight } from "@/lib/markdown";

// Every BinX sample on this page is written as bx`...`: `npm run check:code`
// (scripts/check-code.mjs) finds each one and compiles it with the real
// compiler, so a sample that stops compiling can't ship.
const bx = String.raw;

const BENCH = "https://github.com/binx-lang/compiler/tree/main/bench";

// ===================================================================== hero

const BOOKS = bx`import http
import sqlite

type Book {
  title: String
  author: String
}

fn show(db: sqlite.Conn, req: http.Request) -> http.Response! {
  let id = req.path.replace("/books/", "")
  let row = db.one("select * from books where id = ?", [id]) catch NotFound {
    return NotFound("no book {id}")
  }

  http.json(Book(
    title: row.string("title") ?? "",
    author: row.string("author") ?? "",
  ))
}

fn main() -> ! {
  let db = sqlite.pool("books.db", 8)
  http.serve(8080, fn(req: http.Request) => http.answer(show(db, req)))
}`;

// What the server above answers (run against a books.db with one row).
const REPLIES = [
  { cmd: "curl localhost:8080/books/1", out: ['{"title":"Winter in Montreal","author":"Ana Roy"}'] },
  { cmd: "curl -i localhost:8080/books/9", out: ["HTTP/1.1 404 Not Found", '{"error":"no book 9","fields":{}}'] },
];

// ======================================================== simple to write

const GREET = bx`type User {
  nickname: String?
  visits: Int
}

fn greet(user: User) -> String {
  let name = user.nickname ?? "friend"

  if user.visits > 10 {
    return "Welcome back, {name}!"
  }

  "Hello, {name}."
}`;

const OTHERS = [
  {
    id: "php",
    label: "PHP",
    file: "greet.php",
    lang: "php",
    code: `<?php

class User
{
    public function __construct(
        public ?string $nickname,
        public int $visits,
    ) {}
}

function greet(User $user): string
{
    $name = $user->nickname ?? 'friend';

    if ($user->visits > 10) {
        return "Welcome back, {$name}!";
    }

    return "Hello, {$name}.";
}`,
  },
  {
    id: "python",
    label: "Python",
    file: "greet.py",
    lang: "python",
    code: `from dataclasses import dataclass

@dataclass
class User:
    nickname: str | None
    visits: int

def greet(user: User) -> str:
    name = user.nickname or "friend"

    if user.visits > 10:
        return f"Welcome back, {name}!"

    return f"Hello, {name}."`,
  },
  {
    id: "ruby",
    label: "Ruby",
    file: "greet.rb",
    lang: "ruby",
    code: `User = Struct.new(:nickname, :visits)

def greet(user)
  name = user.nickname || "friend"

  if user.visits > 10
    return "Welcome back, #{name}!"
  end

  "Hello, #{name}."
end`,
  },
  {
    id: "typescript",
    label: "TypeScript",
    file: "greet.ts",
    lang: "typescript",
    code: `type User = {
  nickname?: string;
  visits: number;
};

function greet(user: User): string {
  const name = user.nickname ?? "friend";

  if (user.visits > 10) {
    return \`Welcome back, \${name}!\`;
  }

  return \`Hello, \${name}.\`;
}`,
  },
];

// ======================================================= fast on small machines
// Every figure comes from the benchmark READMEs in the compiler's repository.

const NUMBERS = [
  {
    figure: "149,000",
    what: "JSON requests a second, from a server using 7 MB of memory.",
    bars: [
      { name: "BinX", value: 149000, note: "7 MB" },
      { name: "Rust + tokio", value: 133100, note: "34 MB" },
      { name: "Go net/http", value: 103000, note: "76 MB" },
    ],
    format: (v: number) => v.toLocaleString("en-US"),
    detail: "2,000 connections at once, every header checked.",
    source: `${BENCH}/compare`,
    sourceLabel: "bench/compare",
  },
  {
    figure: "1,000,000",
    what: "processes alive at once, in a third of a gigabyte.",
    bars: [
      { name: "BinX", value: 339, note: "0.90 s" },
      { name: "Rust + tokio", value: 501, note: "1.01 s" },
      { name: "Go", value: 2600, note: "1.87 s" },
    ],
    format: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)} GB` : `${v} MB`),
    detail: "Peak memory. Each one waits on a channel, then answers.",
    source: `${BENCH}/compare`,
    sourceLabel: "bench/compare",
  },
  {
    figure: "0.08 s",
    what: "to price five million invoice lines, Quebec taxes included, exact to the cent.",
    bars: [
      { name: "BinX", value: 0.08, note: "Decimal" },
      { name: "Rust", value: 0.21, note: "rust_decimal" },
      { name: "Go", value: 1.46, note: "shopspring" },
    ],
    format: (v: number) => `${v.toFixed(2)} s`,
    detail: "Each language's most used decimal library. Every check on.",
    source: `${BENCH}/compute/money_lib`,
    sourceLabel: "bench/compute",
  },
];

// ================================================================ in the box

const BOX = [
  { name: "A web server", text: "HTTP and HTTPS, and a client that reads like Laravel's. Each connection is its own process.", href: "/docs/stdlib#http-an-http11-server" },
  { name: "SQLite", text: "A whole database inside your program. Nothing to install, nothing to run beside it.", href: "/docs/sqlite" },
  { name: "Money that adds up", text: "Exact Decimal numbers: 0.1 + 0.2 is 0.3, and a cent is never lost.", href: "/docs/language#decimal" },
  { name: ".env settings", text: "Read the way you know from Laravel, and checked when the program starts.", href: "/docs/stdlib#env-environment-variables-and-env-files" },
  { name: "Tests", text: "binx test, with coverage and benchmarks. The formatter is in the same tool.", href: "/docs/testing" },
  { name: "One file to deploy", text: "Build on your Mac for Linux. Copy one file to a $5 server and run it.", href: "/docs/deploying" },
];

const DEPLOY = `binx build --target linux-x86_64 server.bx -o server
scp server me@my-server:/opt/app/
ssh me@my-server /opt/app/server`;

// ============================================================= sleep at night

const CALM = [
  {
    name: "A crash stays small.",
    text: "Every request runs in its own process. If one crashes, the rest keep answering, and a supervisor starts it again.",
    href: "/docs/concurrency#supervisors-restart-what-crashes",
  },
  {
    name: "Failures are values.",
    text: "No null, no hidden exceptions. Return NotFound and the client gets a 404, with a clear JSON body.",
    href: "/docs/stdlib#failures-the-right-status-by-itself",
  },
  {
    name: "Outages you can replay.",
    text: "Tests can crash your services, cut the network and skew the clocks. The seed that broke it breaks it again, exactly.",
    href: "/docs/network-faults",
  },
];

// ============================================================ what to build

const PACKAGES = [
  "PostgreSQL",
  "MySQL",
  "Redis",
  "Kafka",
  "gRPC",
  "Protocol Buffers",
  "RabbitMQ",
  "NATS",
  "Amazon SQS",
  "AWS",
  "Mail",
  "Queues",
  "Migrations",
  "Templates",
  "OpenTelemetry",
  "Regex",
  "XML",
  "JSON Schema",
  "Zip",
  "Zstandard",
];

export default async function Home() {
  const [books, greet, deploy, ai, ...others] = await Promise.all([
    highlight(BOOKS),
    highlight(GREET),
    highlight(DEPLOY, "sh"),
    highlight("binx skills install\nclaude mcp add binx -- binx mcp", "sh"),
    ...OTHERS.map((o) => highlight(o.code, o.lang)),
  ]);
  const samples: Sample[] = OTHERS.map((o, i) => ({ id: o.id, label: o.label, file: o.file, html: others[i] }));

  return (
    <main id="main" className="home">
      {/* ================================================================ hero */}
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="home-wrap text-center">
          <p className="home-launch home-in" style={{ "--d": "0ms" } as React.CSSProperties}>
            Launching January 2027
          </p>
          <h1 id="hero-title" className="home-display home-in" style={{ "--d": "80ms" } as React.CSSProperties}>
            {stop("Joyful to write.")}
            <br />
            {stop("Fast on small machines.")}
          </h1>
          <p className="home-lede home-in mx-auto" style={{ "--d": "180ms" } as React.CSSProperties}>
            BinX reads like the languages you love, and compiles to one small, fast program that&apos;s happy on a $5 server.
          </p>
          <div className="home-in mt-10 flex flex-wrap justify-center gap-3" style={{ "--d": "260ms" } as React.CSSProperties}>
            <Link href="/playground" className="home-button home-button-primary">
              Try it in your browser
            </Link>
            <Link href="/docs/getting-started" className="home-button">
              Install
            </Link>
          </div>
        </div>

        <div className="home-stage">
          <figure className="home-window home-rise" aria-label="books.bx: a JSON API with SQLite">
            <figcaption className="home-window-bar">
              <span className="home-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span>books.bx</span>
            </figcaption>
            <div className="home-code home-code-hero" dangerouslySetInnerHTML={{ __html: books }} />
          </figure>

          <figure className="home-terminal" aria-label="What the server answers">
            <div className="home-terminal-body">
              {REPLIES.map((r, i) => (
                <div key={r.cmd} className="home-reply" style={{ "--d": `${900 + i * 700}ms` } as React.CSSProperties}>
                  <p>
                    <span className="home-prompt" aria-hidden="true">
                      ${" "}
                    </span>
                    {r.cmd}
                  </p>
                  {r.out.map((line) => (
                    <p key={line} className={line.startsWith("HTTP") ? "home-status" : "home-out"}>
                      {line}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </figure>
        </div>
        <p className="home-caption">A JSON API with SQLite, complete. Ask for a book that isn&apos;t there, and the answer is a 404, by itself.</p>
      </section>

      {/* =============================================================== story */}
      <section className="home-story" aria-labelledby="story-title">
        <div className="home-wrap-narrow">
          <h2 id="story-title" className="sr-only">
            Why BinX exists
          </h2>
          <div className="home-story-text">
            <p className="home-reveal">I&apos;ve written PHP for most of my life, and I love it. Laravel made every day of that work a pleasure.</p>
            <p className="home-reveal">But the machine my services run on is small, and speed was never PHP&apos;s strength.</p>
            <p className="home-reveal">So I wondered: could a language be as pleasant as Laravel, and as fast as Rust and C?</p>
            <p className="home-reveal">BinX is my answer. Simple to write, kind to small machines, and made to bring the joy back to programming.</p>
          </div>
          <p className="home-signature">
            <LogoMark className="size-6" playful={false} />
            Why BinX exists, in its creator&apos;s words.{" "}
            <Link href="/about" className="home-link">
              The story and the cat
            </Link>
          </p>
        </div>
      </section>

      {/* ===================================================== simple to write */}
      <section className="home-section" aria-labelledby="simple-title">
        <div className="home-wrap">
          <header className="home-head">
            <h2 id="simple-title" className="home-title">
              {stop("You already know it.")}
            </h2>
            <p className="home-sub">
              If you write PHP, Python, Ruby or TypeScript, BinX will feel like home: the same ideas, fewer symbols, and a compiler that finds the mistakes before your
              users do.
            </p>
          </header>
          <div className="mt-14">
            <Compare samples={samples} binx={greet} />
          </div>
          <p className="mt-10 text-center">
            <Link href="/docs/from-php" className="home-link">
              BinX for PHP developers
            </Link>
          </p>
        </div>
      </section>

      {/* =============================================== fast on small machines */}
      <section className="home-section home-band" aria-labelledby="fast-title">
        <div className="home-wrap">
          <header className="home-head">
            <h2 id="fast-title" className="home-title">
              {stop("Fast, even on a small machine.")}
            </h2>
            <p className="home-sub">Measured on one Apple M1 laptop, with BinX&apos;s safety checks on. The code and the method are public, so you can run them yourself.</p>
          </header>

          <div className="home-numbers">
            {NUMBERS.map((n) => {
              const max = Math.max(...n.bars.map((b) => b.value));
              return (
                <article key={n.figure} className="home-number">
                  <h3>
                    <span className="home-figure">{n.figure}</span>
                    <span className="home-figure-label">{n.what}</span>
                  </h3>
                  <ul className="home-bars">
                    {n.bars.map((b) => (
                      <li key={b.name} className={b.name === "BinX" ? "is-binx" : undefined}>
                        <span className="home-bar-name">{b.name}</span>
                        <span className="home-bar-track" aria-hidden="true">
                          <span style={{ width: `${Math.max(2, (b.value / max) * 100)}%` }} />
                        </span>
                        <span className="home-bar-value">
                          {n.format(b.value)} <span className="home-bar-note">{b.note}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="home-number-detail">
                    {n.detail}{" "}
                    <a href={n.source} className="home-link" target="_blank" rel="noreferrer">
                      {n.sourceLabel}
                    </a>
                  </p>
                </article>
              );
            })}
          </div>

          <details className="home-details">
            <summary>Every benchmark, with how it was measured</summary>
            <AllBenchmarks />
          </details>
        </div>
      </section>

      {/* ======================================================= in the box */}
      <section className="home-section" aria-labelledby="box-title">
        <div className="home-wrap">
          <header className="home-head">
            <h2 id="box-title" className="home-title">
              {stop("Everything you need is in the box.")}
            </h2>
            <p className="home-sub">No framework to choose and no package to hunt for. The first day of a project goes to the project.</p>
          </header>

          <div className="home-box">
            <dl className="home-specs">
              {BOX.map((b) => (
                <div key={b.name}>
                  <dt>
                    <Link href={b.href}>{b.name}</Link>
                  </dt>
                  <dd>{b.text}</dd>
                </div>
              ))}
            </dl>
            <figure className="home-window home-window-small" aria-label="Deploying to a Linux server">
              <figcaption className="home-window-bar">
                <span className="home-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Terminal</span>
              </figcaption>
              <div className="home-code" dangerouslySetInnerHTML={{ __html: deploy }} />
              <p className="home-window-note">Nothing else goes on the server: no runtime, no packages, no containers unless you want one.</p>
            </figure>
          </div>
        </div>
      </section>

      {/* ===================================================== sleep at night */}
      <section className="home-section home-band" aria-labelledby="calm-title">
        <div className="home-wrap">
          <header className="home-head">
            <h2 id="calm-title" className="home-title">
              {stop("Sleep at night.")}
            </h2>
            <p className="home-sub">Things go wrong in production. BinX keeps them small, visible and repeatable.</p>
          </header>
          <div className="home-calm">
            {CALM.map((c) => (
              <div key={c.name}>
                <h3>{c.name}</h3>
                <p>{c.text}</p>
                <Link href={c.href} className="home-link">
                  How it works
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-14 text-center">
            <Link href="/docs/critical-systems" className="home-link">
              BinX for systems that can&apos;t fail
            </Link>
          </p>
        </div>
      </section>

      {/* ======================================================== AI-ready */}
      <section className="home-section" aria-labelledby="ai-title">
        <div className="home-wrap home-split">
          <div>
            <h2 id="ai-title" className="home-title home-title-left">
              {stop("Your AI assistant speaks BinX.")}
            </h2>
            <p className="home-sub home-sub-left">
              BinX is new, so assistants haven&apos;t learned it from the internet. BinX teaches them: skills explain the language, and{" "}
              <code>binx mcp</code> lets them check, run and test what they write before you see it.
            </p>
            <p className="mt-6">
              <Link href="/docs/ai-assistants" className="home-link">
                Set up your assistant
              </Link>
            </p>
          </div>
          <figure className="home-window home-window-small" aria-label="Setting up Claude Code">
            <figcaption className="home-window-bar">
              <span className="home-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span>Terminal</span>
            </figcaption>
            <div className="home-code" dangerouslySetInnerHTML={{ __html: ai }} />
            <p className="home-window-note">Any assistant that speaks MCP can use it.</p>
          </figure>
        </div>
      </section>

      {/* ===================================================== what to build */}
      <section className="home-section home-band" aria-labelledby="build-title">
        <div className="home-wrap">
          <header className="home-head">
            <h2 id="build-title" className="home-title">
              What will you build?
            </h2>
            <p className="home-sub">Web APIs, real-time apps, workers and command-line tools. The packages are ready when you are.</p>
          </header>

          <ul className="home-packages" aria-label="Packages">
            {PACKAGES.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="mt-10 text-center">
            <Link href="/packages" className="home-link">
              Every package
            </Link>
          </p>

          <div className="home-powers">
            <article>
              <p className="home-power-figure">38&times;</p>
              <h3>Faster than COBOL, on COBOL&apos;s own data.</h3>
              <p>
                The cobol package reads mainframe records with the names from their copybook. 2 GB of them in 0.28 s, every check on; GnuCOBOL takes 10.9 s.
              </p>
              <a href={`${BENCH}/cobol`} className="home-link" target="_blank" rel="noreferrer">
                bench/cobol
              </a>
            </article>
            <article>
              <p className="home-power-figure">1.01 s</p>
              <h3>A million DNA reads, level with C.</h3>
              <p>318 MB of sequencing data, with every check on. C takes 0.99 s, Rust 1.03 s. The bio package does the reading.</p>
              <Link href="/science" className="home-link">
                BinX for science
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* ========================================================== closing */}
      <section className="home-close" aria-labelledby="close-title">
        <div className="home-wrap text-center">
          <LogoMark className="home-cat" />
          <h2 id="close-title" className="home-title mt-10">
            {stop("Say hello to BinX.")}
          </h2>
          <p className="home-sub">Write your first program in the browser. Nothing to install.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/playground" className="home-button home-button-primary">
              Open the playground
            </Link>
            <Link href="/docs/getting-started" className="home-button">
              Read the docs
            </Link>
          </div>
          <p className="home-close-links">
            <Link href="/docs/getting-started#your-editor">Your editor</Link>
            <Link href="/docs/cli#binx-top">Watch a running program</Link>
            <Link href="/roadmap">Roadmap</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

// Plus Jakarta's bold full stop sits far from the letter before it at
// display sizes: pull it in a little.
function stop(text: string) {
  if (!text.endsWith(".")) return text;
  return (
    <>
      {text.slice(0, -1)}
      <span className="home-stop">.</span>
    </>
  );
}

// =============================================================== benchmarks
// The full tables from the compiler's bench READMEs, behind a <details>.

const TABLES: { title: string; text: string; unit: string; source: string; rows: [string, number, string][]; format: (v: number) => string; lower?: boolean }[] = [
  {
    title: "JSON server",
    text: "The same JSON server in each language, on one Apple M1 Mac, 2,000 connections at once, best of 3 runs. Each BinX connection is its own process. Hand-written C, with one event loop per core and no safety checks, is still faster.",
    unit: "requests a second",
    source: "compare",
    rows: [
      ["C (hand-written)", 159700, "1 MB"],
      ["BinX", 149000, "7 MB"],
      ["Rust + tokio", 133100, "34 MB"],
      ["Go (minimal HTTP)", 107500, "196 MB"],
      ["Go net/http", 103000, "76 MB"],
      ["Erlang/OTP", 88600, "173 MB"],
      ["Elixir", 86100, "170 MB"],
    ],
    format: (v) => v.toLocaleString("en-US"),
  },
  {
    title: "A million processes",
    text: "One million processes alive at once, each waiting on a channel. A BinX process starts with a 256-byte stack that grows when needed.",
    unit: "peak memory",
    source: "compare",
    lower: true,
    rows: [
      ["BinX", 339, "0.90 s"],
      ["Rust + tokio", 501, "1.01 s"],
      ["Go", 2600, "1.87 s"],
      ["Erlang/OTP", 2500, "2.23 s"],
      ["Elixir", 2900, "2.71 s"],
    ],
    format: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} GB` : `${v} MB`),
  },
  {
    title: "DNA reads",
    text: "Statistics for one million reads (318 MB). BinX's default build checks every addition for overflow and every index for bounds, which C and Rust's release builds skip; the tuned build skips them too, and ties C.",
    unit: "seconds",
    source: "bio",
    lower: true,
    rows: [
      ["C", 0.99, "no checks"],
      ["BinX", 0.99, "tuned: --unchecked"],
      ["BinX", 1.01, "default: checked"],
      ["Rust (noodles)", 1.03, "no checks"],
      ["Rust (std)", 1.09, "no checks"],
    ],
    format: (v) => `${v.toFixed(2)} s`,
  },
  {
    title: "Planets",
    text: "An n-body simulation of the planets, in Float.",
    unit: "seconds",
    source: "compute",
    lower: true,
    rows: [
      ["BinX", 0.64, "checked"],
      ["Rust", 0.75, "no checks"],
      ["C", 0.96, "no checks"],
      ["Go", 0.97, "checked"],
    ],
    format: (v) => `${v.toFixed(2)} s`,
  },
  {
    title: "Maps",
    text: "A million Int keys and 200,000 String keys. BinX's Map keeps a compact list of entries, as Python's dict does; C has no map, so its version carries a typical hand-written one.",
    unit: "seconds",
    source: "compute",
    lower: true,
    rows: [
      ["BinX", 0.2, "checked"],
      ["Rust", 0.33, "no checks"],
      ["Go", 0.41, "checked"],
      ["C", 0.49, "no checks"],
    ],
    format: (v) => `${v.toFixed(2)} s`,
  },
  {
    title: "Mainframe records",
    text: "Totalling 2 GB of COBOL records (21.5 million: EBCDIC text, COMP-3 packed balances), read with the names from the copybook. Same totals for all.",
    unit: "seconds",
    source: "cobol",
    lower: true,
    rows: [
      ["BinX", 0.24, "tuned like Rust"],
      ["Rust", 0.24, "release"],
      ["C", 0.26, "by hand"],
      ["BinX", 0.28, "every check on"],
      ["GnuCOBOL", 10.9, "-O2"],
    ],
    format: (v) => `${v.toFixed(2)} s`,
  },
];

function AllBenchmarks() {
  return (
    <div className="home-tables">
      {TABLES.map((t) => {
        const max = Math.max(...t.rows.map((r) => r[1]));
        return (
          <div key={t.title}>
            <h3>{t.title}</h3>
            <p>
              {t.text}{" "}
              <a href={`${BENCH}/${t.source}`} className="home-link" target="_blank" rel="noreferrer">
                bench/{t.source}
              </a>
            </p>
            <p className="home-table-unit">
              {t.unit}, {t.lower ? "lower is better" : "higher is better"}
            </p>
            <ul className="home-bars home-bars-small">
              {t.rows.map(([name, value, note], i) => (
                <li key={`${i}-${name}`} className={name === "BinX" ? "is-binx" : undefined}>
                  <span className="home-bar-name">{name}</span>
                  <span className="home-bar-track" aria-hidden="true">
                    <span style={{ width: `${Math.max(2, (value / max) * 100)}%` }} />
                  </span>
                  <span className="home-bar-value">
                    {t.format(value)} <span className="home-bar-note">{note.replaceAll("-", "\u2011")}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <p className="home-tables-foot">
        Want another language&apos;s trade-offs? <code>&quot;profile&quot;: &quot;rust&quot;</code> in <code>binx.json</code> turns off the same checks Rust skips, in
        your code only.{" "}
        <Link href="/docs/settings" className="home-link">
          Every setting
        </Link>
      </p>
    </div>
  );
}
