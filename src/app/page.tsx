import {
  Activity,
  ArrowRight,
  Cpu,
  Feather,
  FlaskConical,
  Globe,
  History,
  Landmark,
  Layers,
  LifeBuoy,
  Lock,
  ListChecks,
  PackageCheck,
  Radio,
  ShieldCheck,
  Shuffle,
  Terminal,
  Timer,
} from "lucide-react";
import Link from "next/link";

import { highlight } from "@/lib/markdown";

const SERVER = `import http

type Hello {
  message: String
  version: Int
}

fn route(req: http.Request) -> http.Response {
  match req.path {
    "/" -> http.json(Hello(message: "Hello from BinX!", version: 1))
    _ -> http.text("not found").status(404)
  }
}

fn main() {
  http.serve(8080, route)
}`;

const PROCESSES = `fn worker(id: Int, out: Channel[Int]) {
  out.send(id * id)
}

fn main() {
  let results: Channel[Int] = channel()
  for i in 0..1_000_000 {
    spawn worker(i, results)
  }
  var total = 0
  for i in 0..1_000_000 {
    total += results.receive() ?? 0
  }
  print("done: {total}")
}`;

const SAFE = `type User {
  name: String
  email: String

  fn greeting(self) -> String {
    "Bonjour, {self.name}"
  }
}

fn find(users: List[User], email: String) -> User? {
  for u in users {
    if u.email == email {
      return u
    }
  }
  none
}

fn main() {
  let users = [User("Ana", "ana@mail.com")]
  match find(users, "ana@mail.com") {
    some(u) -> print(u.greeting())
    none -> print("no such user")
  }
}`;

const FEATURES = [
  {
    icon: Feather,
    title: "Simple to read",
    text: "If you know PHP, C, Rust or Go, you can read BinX today: fn, if (…) { … }, \"Hello {name}\". No semicolons, no $, no ceremony. One formatter, and unused code is refused.",
  },
  {
    icon: Cpu,
    title: "Native speed",
    text: "Compiles to machine code. Number-crunching goes through LLVM, the optimizer behind C and Rust: with every safety check on, BinX keeps pace with Rust and beats C on some of our benchmarks. No VM, no garbage collector, no pauses.",
  },
  {
    icon: Layers,
    title: "Millions of processes",
    text: "Erlang-style processes that start at 256 bytes and share nothing. Write plain, blocking code; the scheduler spreads it across every core. No async/await.",
  },
  {
    icon: ShieldCheck,
    title: "Safe by default",
    text: "No null. Overflow, bad indexes and runaway recursion stop with the line number instead of corrupting data. A crash stops only its own process, and a supervisor can restart it. TLS and cryptography come from mbedTLS, an audited library, and certificates are always checked.",
  },
];

const FIELDS = [
  {
    icon: Globe,
    title: "Web services and APIs",
    text: "A JSON API in one small binary: faster than Rust, Go and Erlang in our benchmark, in about 7 MB of memory. HTTPS built in, with certificates always checked, an HTTP client that reads like Laravel's (mutual TLS, retries, fakes for tests), a PostgreSQL driver, and dates that JSON writes as ISO text.",
    href: "/docs/stdlib",
    cta: "The http module",
    today: true,
  },
  {
    icon: Radio,
    title: "Real-time systems",
    text: "Chat, game servers, live dashboards: one process per user, a million of them in a third of a gigabyte, and a crash stays in its process.",
    href: "/docs/concurrency",
    cta: "How processes work",
    today: true,
  },
  {
    icon: FlaskConical,
    title: "Science and research",
    text: "DNA analysis with the bio package, epidemic models and simulations, faster than Rust and close to C, on every core, with errors that can't silently corrupt results.",
    href: "/science",
    cta: "See the science examples",
    today: true,
  },
  {
    icon: Terminal,
    title: "Command-line tools",
    text: "Starts instantly and ships as one file with nothing to install, built for your Linux server right from your Mac. Reads files of any size, gzip included, plus arguments and .env settings.",
    href: "/docs/getting-started",
    cta: "Get started",
    today: true,
  },
  {
    icon: Landmark,
    title: "Finance and exact money math",
    text: "Exact Decimal numbers are built in: 38 digits, 0.1 + 0.2 is exactly 0.3, and an overflow stops the program instead of losing digits. The cobol package reads mainframe records as they are: 38 times faster than GnuCOBOL on 2 GB.",
    href: "/docs/language#decimal",
    cta: "How Decimal works",
    today: true,
  },
  {
    icon: Cpu,
    title: "Hardware and IoT",
    text: "Linux devices first, then microcontrollers: safe drivers, with unsafe memory access kept rare, visible and opt-in.",
    href: "/roadmap",
    cta: "See the plan",
    today: false,
  },
];

// What BinX guarantees for systems that can't fail (docs/critical-systems.md).
const CRITICAL = [
  {
    icon: ShieldCheck,
    title: "No pauses, no leaks",
    text: "No garbage collector: memory is freed the moment it's unused. Values can't form cycles, and every example program ends with zero leaks under a leak checker, on every change.",
    href: "/docs/memory",
  },
  {
    icon: Timer,
    title: "Urgent work first",
    text: "Process priorities, 10 ms time slices, sized channels that keep memory flat under overload, and a time limit on every wait.",
    href: "/docs/concurrency#priorities-urgent-work-first",
  },
  {
    icon: ListChecks,
    title: "Every failure accounted for",
    text: "No null and no hidden exceptions. `binx check --failures` lists where every failure goes, and fails CI when one can stop the program.",
    href: "/docs/cli#--failures-where-every-failure-goes",
  },
  {
    icon: Shuffle,
    title: "Races and outages you can replay",
    text: "`binx test --seeds 1000 --faults all` runs your services as nodes in one test, then crashes them, cuts the network between them and skews their clocks. The seed that charges an order twice replays it exactly, every time.",
    href: "/docs/network-faults#several-machines-in-one-test",
  },
  {
    icon: Lock,
    title: "Locked in by the system",
    text: "`\"sandbox\"` in binx.json: Linux or macOS stops the program from touching anything it didn't declare. Even an exploited bug can't read your keys or start a shell.",
    href: "/docs/sandbox",
  },
  {
    icon: LifeBuoy,
    title: "One crash stays one crash",
    text: "A panic stops only its own process, a supervisor restarts it, and a process over its memory limit is stopped alone. The rest of the server keeps answering.",
    href: "/docs/concurrency#crashes-stay-inside-their-process",
  },
  {
    icon: PackageCheck,
    title: "Provably the code you reviewed",
    text: "Signed packages, checked on every download, and builds reproducible byte for byte, with `binx sbom` listing everything inside. See what each package reaches, and forbid the rest.",
    href: "/docs/critical-systems#supply-chain",
  },
  {
    icon: Activity,
    title: "Visible from day one",
    text: "Prometheus metrics and OpenTelemetry traces, metrics and logs with the observe package. A trace follows each request into every process it starts, logs carry their trace, and crashes and backlogs come straight from the scheduler.",
    href: "/docs/critical-systems#production-visibility",
  },
  {
    icon: History,
    title: "Defined, and kept that way",
    text: "A written specification says exactly what your code means, and every example in it is tested. Code for an edition compiles unchanged with every future BinX; breaking changes wait for a new edition, and `binx upgrade` moves you to it.",
    href: "/docs/critical-systems#the-compatibility-promise",
  },
];

// Text with `commands` in backticks: each command in code, never split
// across lines.
function withCode(text: string) {
  return text.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="font-mono text-xs whitespace-nowrap">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export default async function Home() {
  const [server, processes, safe] = await Promise.all([highlight(SERVER), highlight(PROCESSES), highlight(SAFE)]);
  return (
    <main id="main">
      <section className="mx-auto w-full max-w-6xl px-4 pt-20 pb-16 sm:px-6 sm:pt-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
              <span className="bg-success size-1.5 rounded-full" /> In development · macOS, and Linux on ARM and Intel/AMD
            </p>
            <h1 className="mt-6 text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Simple to write.
              <br />
              <span className="text-muted-foreground">Fast as C. Safe by default.</span>
            </h1>
            <p className="text-muted-foreground mt-6 max-w-xl text-lg leading-8">
              BinX is a general-purpose language for anything that must be fast, cheap to run and hard to break: web services, real-time systems, science and
              tools. It&apos;s simple to read, compiles to native code, and runs millions of lightweight processes on every core.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/playground"
                className="bg-primary text-primary-foreground inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-medium transition-opacity hover:opacity-90"
              >
                Try it in your browser <ArrowRight className="size-4" />
              </Link>
              <Link href="/docs/getting-started" className="hover:bg-muted inline-flex h-11 items-center rounded-xl border px-5 text-sm font-medium transition-colors">
                Get started
              </Link>
            </div>
          </div>
          <CodeCard title="server.bx" html={server} />
        </div>
      </section>

      <section className="border-y">
        <div className="mx-auto grid w-full max-w-6xl gap-px px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="py-10 sm:px-6 lg:first:ps-0">
              <f.icon className="text-brand size-5" />
              <h2 className="mt-4 font-semibold">{f.title}</h2>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="faster-than-rust-go-and-erlang-in-7-mb" className="text-2xl font-semibold tracking-tight sm:text-3xl">Faster than Rust, Go and Erlang, in 7 MB</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              The same JSON server in six languages, run natively on the same Apple M1 Mac at 2,000 concurrent connections (best of 3 runs). Each BinX connection is its own process.
              Hand-written C, with one event loop per core and no safety checks, is still faster.
              Method and caveats are in the repository (<code className="font-mono text-sm">bench/compare</code>).
            </p>
            <BenchTable
              unit="requests / second"
              rows={[
                ["C (hand-written)", 159700, "1 MB"],
                ["BinX", 149000, "7 MB"],
                ["Rust + tokio", 133100, "34 MB"],
                ["Go (minimal HTTP)", 107500, "196 MB"],
                ["Go net/http", 103000, "76 MB"],
                ["Erlang/OTP", 88600, "173 MB"],
                ["Elixir", 86100, "170 MB"],
              ]}
            />
          </div>
          <div>
            <h2 id="a-million-processes-in-a-third-of-a-gigabyte" className="text-2xl font-semibold tracking-tight sm:text-3xl">A million processes, in a third of a gigabyte</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              One million processes alive at once, each waiting on a channel. A BinX process starts with a 256-byte stack that grows when needed.
            </p>
            <BenchTable
              unit="peak memory"
              lowerIsBetter
              rows={[
                ["BinX", 339, "0.90 s"],
                ["Rust + tokio", 501, "1.01 s"],
                ["Go", 2600, "1.87 s"],
                ["Erlang/OTP", 2500, "2.23 s"],
                ["Elixir", 2900, "2.71 s"],
              ]}
              format={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} GB` : `${v} MB`)}
            />
          </div>
        </div>
        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="safety-checks-on-and-still-level-with-rust" className="text-2xl font-semibold tracking-tight sm:text-3xl">Safety checks on, and still level with Rust</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              Statistics for one million DNA reads (318 MB: GC content, quality, every 11-letter k-mer). BinX&apos;s default build checks every addition for
              overflow and every index for bounds, which C and Rust&apos;s release builds skip; the tuned build skips them too, and ties C. About 34 MB of memory for all.
              Details in <code className="font-mono text-sm">bench/bio</code>.
            </p>
            <p className="text-muted-foreground mt-3 leading-7">
              Want another language&apos;s trade-offs? One word in <code className="font-mono text-sm">binx.json</code>,{" "}
              <code className="font-mono text-sm">&quot;profile&quot;: &quot;rust&quot;</code> (or <code className="font-mono text-sm">go</code>,{" "}
              <code className="font-mono text-sm">c</code>), turns off the same checks they skip, in your code only, and{" "}
              <code className="font-mono text-sm">@checked</code> keeps a function fully checked.{" "}
              <Link href="/docs/settings" className="text-foreground underline underline-offset-4">
                Every setting
              </Link>
              .
            </p>
            <BenchTable
              unit="seconds"
              lowerIsBetter
              rows={[
                ["C", 0.99, "no checks"],
                ["BinX", 0.99, "tuned: --unchecked"],
                ["BinX", 1.01, "default: checked"],
                ["Rust (noodles)", 1.03, "no checks"],
                ["Rust (std)", 1.09, "no checks"],
              ]}
              format={(v) => `${v.toFixed(2)} s`}
            />
          </div>
          <div>
            <h2 id="faster-than-c-on-some-workloads" className="text-2xl font-semibold tracking-tight sm:text-3xl">Faster than C on some workloads</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              An n-body simulation of the planets, in Float, and a hash table: a million Int keys and 200,000 String keys. BinX&apos;s built-in{" "}
              <code className="font-mono text-sm">Map</code> keeps a small index into a compact list of entries, as Python&apos;s dict does, which stays in the
              processor&apos;s cache; C has no map, so its version carries a typical hand-written one. Details in{" "}
              <code className="font-mono text-sm">bench/compute</code>.
            </p>
            <BenchTable
              unit="seconds, planets"
              lowerIsBetter
              rows={[
                ["BinX", 0.64, "checked"],
                ["Rust", 0.75, "no checks"],
                ["C", 0.96, "no checks"],
                ["Go", 0.97, "checked"],
              ]}
              format={(v) => `${v.toFixed(2)} s`}
            />
            <BenchTable
              unit="seconds, maps"
              lowerIsBetter
              rows={[
                ["BinX", 0.2, "checked"],
                ["Rust", 0.33, "no checks"],
                ["Go", 0.41, "checked"],
                ["C", 0.49, "no checks"],
              ]}
              format={(v) => `${v.toFixed(2)} s`}
            />
          </div>
          <div>
            <h2 id="38-times-faster-than-cobol" className="text-2xl font-semibold tracking-tight sm:text-3xl">38 times faster than COBOL</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              Totalling 2 GB of mainframe records (21.5 million: EBCDIC text, COMP-3 packed balances, big-endian counts), read with the fields&apos; names
              from the COBOL copybook. Same totals for all. Details in <code className="font-mono text-sm">bench/cobol</code>.
            </p>
            <BenchTable
              unit="seconds"
              lowerIsBetter
              rows={[
                ["BinX", 0.24, "tuned like Rust"],
                ["Rust", 0.24, "release"],
                ["C", 0.26, "by hand"],
                ["BinX", 0.28, "every check on"],
                ["GnuCOBOL", 10.9, "-O2"],
              ]}
              format={(v) => `${v.toFixed(2)} s`}
            />
          </div>
        </div>
      </section>

      <section className="bg-muted/40 border-y">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 id="concurrency-without-the-ceremony" className="text-2xl font-semibold tracking-tight sm:text-3xl">Concurrency without the ceremony</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              <code className="font-mono text-sm">spawn</code> starts a process; channels connect them. Processes share nothing, so data races are impossible, and a
              crash in one never takes down the rest. Supervisors restart the ones that crash, as in Erlang, links tie processes together, any process can be stopped cleanly, every wait can have a time limit, a restarted service keeps its inbox, a runaway process is stopped at its memory limit, for each process or shared by a group (set once for the whole project in <code className="font-mono text-sm">binx.json</code>), and a channel with a size makes a fast writer wait for a slow reader. A function says what went wrong (<code className="font-mono text-sm">NotFound</code>, <code className="font-mono text-sm">Invalid</code>, <code className="font-mono text-sm">Unauthorized</code>...), and the web server answers with the right status by itself. Failures pass up on their own, with no <code className="font-mono text-sm">try</code> on every line, and <code className="font-mono text-sm">catch</code> handles them where you choose; <code className="font-mono text-sm">binx check --failures</code> shows where every failure goes.
              Long computations are time-sliced, so one busy process can&apos;t freeze the others.
            </p>
            <Link href="/docs/concurrency" className="text-brand mt-6 inline-flex items-center gap-1 text-sm font-medium">
              How concurrency works <ArrowRight className="size-4" />
            </Link>
          </div>
          <CodeCard title="processes.bx" html={processes} />
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
        <CodeCard title="users.bx" html={safe} className="lg:order-1" />
        <div className="lg:order-2">
          <h2 id="no-null-no-surprises" className="text-2xl font-semibold tracking-tight sm:text-3xl">No null. No surprises.</h2>
          <p className="text-muted-foreground mt-4 leading-7">
            A value that might be missing says so in its type (<code className="font-mono text-sm">User?</code>), and the compiler won&apos;t let you use it before
            you check. <code className="font-mono text-sm">&quot;1&quot; == 1</code> is a compile error, not <code className="font-mono text-sm">true</code>. Memory is
            freed automatically the moment it&apos;s no longer used.
          </p>
          <Link href="/docs/security" className="text-brand mt-6 inline-flex items-center gap-1 text-sm font-medium">
            What BinX guarantees <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="bg-muted/40 border-y">
        <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
          <div className="max-w-2xl">
            <h2 id="built-for-systems-that-cant-fail" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Built for systems that can&apos;t fail
            </h2>
            <p className="text-muted-foreground mt-4 leading-7">
              Payments, telecom, control systems: where a crash costs money, or more. BinX gives you the guarantees, and the tools to prove them to an
              auditor. It also says plainly what it doesn&apos;t do yet: it&apos;s soft real-time, like Erlang and Go, not certified hard real-time.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CRITICAL.map((c) => (
              <Link key={c.title} href={c.href} className="group bg-background hover:bg-muted/50 rounded-2xl border p-6 transition-colors">
                <c.icon className="text-brand size-5" />
                <h3 className="mt-4 font-semibold">{c.title}</h3>
                <p className="text-muted-foreground mt-2 text-sm leading-6">{withCode(c.text)}</p>
              </Link>
            ))}
          </div>
          <Link href="/docs/critical-systems" className="text-brand mt-8 inline-flex items-center gap-1 text-sm font-medium">
            BinX for systems that can&apos;t fail <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
          <div className="max-w-2xl">
            <h2 id="one-language-from-the-web-to-the-lab" className="text-2xl font-semibold tracking-tight sm:text-3xl">One language, from the web to the lab</h2>
            <p className="text-muted-foreground mt-4 leading-7">
              The same small set of ideas (plain code, native speed, isolated processes, no hidden failures) fits very different work. Specialized tools come as
              packages (<Link href="/packages" className="text-foreground underline underline-offset-4">postgres, bio and cobol</Link> so far), so the language
              stays small while it grows into each field.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FIELDS.map((f) => (
              <Link key={f.title} href={f.href} className="group hover:bg-muted/50 rounded-2xl border p-6 transition-colors">
                <div className="flex items-center justify-between">
                  <f.icon className="text-brand size-5" />
                  <span
                    className={
                      f.today
                        ? "rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700 dark:text-emerald-400"
                        : "text-muted-foreground rounded-full border px-2 py-0.5 text-xs"
                    }
                  >
                    {f.today ? "Works today" : "On the roadmap"}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="text-muted-foreground mt-2 text-sm leading-6">{f.text}</p>
                <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium">
                  {f.cta} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-20 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 id="write-your-first-program" className="text-2xl font-semibold tracking-tight">Write your first program</h2>
            <p className="text-muted-foreground mt-2">The playground checks, completes and runs BinX right in your browser. Nothing to install.</p>
            <p className="text-muted-foreground mt-1">
              In your editor, the language server shows errors as you type, types on hover, definitions and completion.{" "}
              <Link href="/docs/getting-started#your-editor" className="text-foreground underline underline-offset-4">
                Set up VS Code or another editor
              </Link>
              .
            </p>
            <p className="text-muted-foreground mt-1">
              With an AI assistant, BinX&apos;s skills teach it the language, and <code>binx mcp</code> lets it check, run and test what it writes.{" "}
              <Link href="/docs/ai-assistants" className="text-foreground underline underline-offset-4">
                Set up your assistant
              </Link>
              .
            </p>
            <p className="text-muted-foreground mt-1">
              While it runs, <code>binx top</code> shows every process inside your program: its state, its memory and the messages waiting for it.{" "}
              <Link href="/docs/cli#binx-top" className="text-foreground underline underline-offset-4">
                Watch a program
              </Link>
              .
            </p>
          </div>
          {/* shrink-0: the text beside it never squeezes the buttons. */}
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/playground"
              className="bg-primary text-primary-foreground inline-flex h-13 items-center gap-2 rounded-xl px-7 text-base font-medium whitespace-nowrap transition-opacity hover:opacity-90"
            >
              Open the playground <ArrowRight className="size-5" />
            </Link>
            <Link href="/roadmap" className="hover:bg-muted inline-flex h-13 items-center rounded-xl border px-7 text-base font-medium whitespace-nowrap transition-colors">
              Roadmap
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function CodeCard({ title, html, className }: { title: string; html: string; className?: string }) {
  return (
    <div className={`bg-code overflow-hidden rounded-2xl border shadow-sm ${className ?? ""}`}>
      <div className="text-muted-foreground flex items-center gap-2 border-b px-4 py-2.5 font-mono text-xs">
        <span className="flex gap-1.5">
          <span className="bg-border size-2.5 rounded-full" />
          <span className="bg-border size-2.5 rounded-full" />
          <span className="bg-border size-2.5 rounded-full" />
        </span>
        <span className="ms-2">{title}</span>
      </div>
      <div className="overflow-x-auto p-5 font-mono text-[13px] leading-6 [&_pre]:!bg-transparent" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

function BenchTable({
  rows,
  unit,
  lowerIsBetter,
  format = (v) => v.toLocaleString("en-US"),
}: {
  rows: [string, number, string][];
  unit: string;
  lowerIsBetter?: boolean;
  format?: (v: number) => string;
}) {
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <div className="mt-8">
      <p className="text-muted-foreground mb-3 text-xs">
        {unit} · {lowerIsBetter ? "lower is better" : "higher is better"}
      </p>
      {/* One grid for the whole list: each column is as wide as its widest
          entry, so every number and every note lines up. On a phone the
          note goes under the name, leaving room for the bar. */}
      <ul className="grid grid-cols-[7rem_1fr_auto] items-center gap-x-3 gap-y-2.5 text-sm sm:grid-cols-[8.5rem_1fr_auto_auto]">
        {rows.map(([name, value, extra], i) => (
          // Two rows can share a name (BinX's default and tuned builds).
          <li key={`${i}-${name}`} className="contents">
            <span className={name === "BinX" ? "font-semibold" : "text-muted-foreground"}>
              {name}
              <span className="text-muted-foreground block font-mono text-[11px] font-normal opacity-70 sm:hidden">
                {/* Non-breaking hyphens: `--unchecked` stays whole. */}
                {extra.replaceAll("-", "\u2011")}
              </span>
            </span>
            <span className="bg-muted h-2 overflow-hidden rounded-full">
              <span
                className={`block h-full rounded-full ${name === "BinX" ? "bg-brand" : "bg-foreground/25"}`}
                style={{ width: `${Math.max(3, (value / max) * 100)}%` }}
              />
            </span>
            <span className="text-muted-foreground text-end font-mono text-xs whitespace-nowrap tabular-nums">
              {format(value)}
            </span>
            <span className="text-muted-foreground hidden font-mono text-xs whitespace-nowrap tabular-nums opacity-70 sm:block">
              {extra}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
