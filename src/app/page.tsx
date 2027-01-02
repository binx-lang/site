import { Download, Hammer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Compare, type Sample } from "@/components/home/compare";
import { StoryRest, StoryTeaser } from "@/components/home/creator-story";
import { ChatScene } from "@/components/home/chat-scene";
import { Examples } from "@/components/home/examples";
import { InstallCommand } from "@/components/home/install";
import { Banner, Bars, stop } from "@/components/home/kit";
import { OTHER_LANGUAGES } from "@/components/home/languages";
import { HomeMotion } from "@/components/home/motion";
import { PackagePicker, type PackageSample } from "@/components/home/package-picker";
import { Story } from "@/components/home/story";
import { TopConsole } from "@/components/home/top-console";
import topStart from "@/components/home/top-start.json";
import type { Change } from "@/components/home/top-story";
import { Terminal } from "@/components/home/terminal";
import { LogoMark } from "@/components/logo";
import { highlight } from "@/lib/markdown";

import boardCloseup from "../../public/images/board-closeup.webp";
import creator from "../../public/images/creator.webp";
import handsLaptop from "../../public/images/hands-laptop.webp";
import lighthouse from "../../public/images/lighthouse.webp";
import stoneBridge from "../../public/images/stone-bridge.webp";
import { REPORT, REPOSITORY } from "@/lib/site";

// Every BinX sample on this page is written as bx`...`: `npm run check:code`
// (scripts/check-code.mjs) finds each one and compiles it with the real
// compiler, packages included, so a sample that stops compiling can't ship.
const bx = String.raw;
// A .proto file a sample needs (gRPC's): check:code runs binx protoc on it.
const proto = String.raw;

const BENCH = "https://github.com/binx-lang/compiler/tree/main/bench";
const RELEASE = "https://github.com/binx-lang/compiler/releases/latest";

// ===================================================================== hero

const SITES = bx`import fs
import http
import time

// Each site has a process of its own: a slow one keeps nobody waiting.
fn visit(site: String, answers: Channel[String]) {
  answers.send(match http.timeout(5_000).get("https://{site}") {
    ok(answer) -> "{answer.code} {site}"
    err(e) -> "{site}: {e.message}"
  })
}

fn main() -> ! {
  let sites = fs.read("sites.txt").trim().split("\n")
  let answers: Channel[String] = channel()
  let began = time.now_ms()

  for site in sites {
    spawn visit(site, answers)
  }

  for _ in sites {
    let answer = answers.receive() ?? ""
    if not answer.starts_with("200") {
      print(answer)
    }
  }
  print("{sites.len()} sites in {(time.now_ms() - began) / 1000} seconds")
}`;

// What it prints: copied from a real run, over TLS, against a hundred pretend
// sites that take from 0.2 to 1.8 seconds to answer, three of them broken.
const VISITS = [
  {
    cmd: "binx run sites.bx",
    out: [
      "503 metro-plateau.example",
      "404 library-laval.example",
      "canoe.example: no complete answer in time (timeout)",
      "100 sites in 5 seconds",
    ],
    takes: 1600,
  },
];

const MILLION = bx`import process

// Waits for the start, then answers with its own number.
fn worker(number: Int, start: Channel[Bool], answers: Channel[Int]) {
  let _ = start.receive()
  answers.send(number)
}

fn main() {
  let start: Channel[Bool] = channel()
  let answers: Channel[Int] = channel()

  for number in 0..1_000_000 {
    spawn worker(number, start, answers)
  }

  let now = process.stats()
  print("{now.processes} processes alive, in {now.memory / 1_000_000} MB")

  start.close() // wakes every one of them

  var sum = 0
  for _ in 0..1_000_000 {
    sum += answers.receive() ?? 0
  }
  print("all of them answered: {sum}")
}`;

// A real run too, on an M1 Mac with 8 cores: half a second to 0.7 in three runs.
const ALIVE = [
  {
    cmd: "binx run million.bx",
    out: ["1000001 processes alive, in 367 MB", "all of them answered: 499999500000"],
    takes: 700,
  },
];

// The whole example, with its page: examples/servers/chat.bx in the compiler's repository.
const CHAT = bx`import http
import websocket

enum News {
  Joined(visitor: websocket.Socket)
  Said(text: String)
}

// One process knows who's here. Everybody tells it what happens.
fn room(news: Channel[News]) {
  var here: List[websocket.Socket] = []

  while true {
    match news.receive() {
      some(Joined(visitor)) -> here.push(visitor)
      some(Said(text)) -> here = websocket.send_to_all(here, text)
      none -> return
    }
  }
}

// Each visitor has a process too.
fn talk(visitor: websocket.Socket, news: Channel[News]) -> ! {
  news.send(Joined(visitor))

  while true {
    match visitor.receive_text()? {
      some(text) -> news.send(Said(text))
      none -> return
    }
  }
}

fn main() -> ! {
  let news: Channel[News] = channel()
  spawn room(news)

  http.serve(8080, fn(req) {
    websocket.accept(req, fn(visitor) => talk(visitor, news))
  })
}`;

// What two visitors of the server above got, in a real run.
const SAID: { who: "left" | "right"; text: string }[] = [
  { who: "left", text: "Salut! Anyone here?" },
  { who: "right", text: "Yes, in the other window." },
  { who: "left", text: "And we both see it at once." },
];

const BOOKS = bx`import http
import sqlite

type Book {
  title: String
  author: String
}

fn show(db: sqlite.Conn, req: http.Request) -> http.Response! {
  let id = req.param("id").required()
  let book: Book = db.one("select * from books where id = {id}") catch NotFound {
    return NotFound("no book {id}")
  }

  http.json(book)
}

fn main() -> ! {
  let db = sqlite.pool("books.db", 8)
  http.routes().get('/books/{id}', fn(req) => show(db, req)).serve(8080)
}`;

// What the server above answers: copied from a real run, against a books.db
// with one row.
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
    detail: "2,000 connections at once from wrk, every header checked.",
    source: `${BENCH}/json-server`,
    sourceLabel: "bench/json-server",
  },
  {
    figure: "1,000,000",
    what: "processes alive at once, in 353 MB.",
    bars: [
      { name: "BinX", value: 353, note: "0.85 s" },
      { name: "Rust + tokio", value: 501, note: "1.04 s" },
      { name: "Go", value: 2500, note: "2.27 s" },
    ],
    // Megabytes, so the column lines up: 2.5 GB is 2,500 MB.
    format: (v: number) => `${v.toLocaleString("en-US")} MB`,
    detail: "Peak memory. Each one waits on a channel, then answers.",
    source: `${BENCH}/million-processes`,
    sourceLabel: "bench/million-processes",
  },
  {
    figure: "0.20 s",
    what: "to run two million processes, in groups of 100.",
    bars: [
      { name: "BinX", value: 0.2, note: "94 MB" },
      { name: "Go", value: 0.45, note: "415 MB" },
      { name: "Rust + tokio", value: 0.55, note: "226 MB" },
    ],
    format: (v: number) => `${v.toFixed(2)} s`,
    detail: "Each group answers on a channel of its own.",
    source: `${BENCH}/process-groups`,
    sourceLabel: "bench/process-groups",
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
    source: `${BENCH}/invoices`,
    sourceLabel: "bench/invoices",
  },
];

// ======================================================= caught at the build
// What `binx check` says: each message comes from a real run (the second one's
// help is shortened).

const CAUGHT = [
  {
    name: "Your SQL is checked.",
    text: "BinX reads your migrations when it compiles. A misspelled column stops the build, rows fill your own types, and a value inside the SQL always travels apart from it, so nobody can inject any.",
    file: "orders.bx",
    message: `error: the table \`orders\` has no column \`totl\`
 --> orders.bx:4:20
  |
4 |   db.query("select totl from orders where id = {id}")
  |                    ^^^^
  = help: did you mean \`total\`? (migrations/001_orders.sql)`,
    href: "/docs/databases",
    more: "Databases in BinX",
  },
  {
    name: "Packages ask first.",
    text: "A package can't reach the network, your files or other programs unless your binx.json allows it, while building and while running. An update that suddenly wants more stops the build.",
    file: "main.bx",
    message: `error: the package weather uses the network (\`import http\`), which binx.json doesn't allow it
 --> weather/weather.bx:1:8
  |
1 | import http
  |        ^^^^
  = help: if it should reach the network, run \`binx allow weather\``,
    href: "/docs/packages#permissions-what-a-package-can-reach",
    more: "Package permissions",
  },
];

// ================================================================= packages
// Only packages published under github.com/binx-packages, so every
// `binx add` here works. Each sample uses the package's real API (see its
// README); check:code adds the package to a binx.json and compiles it.

const PKG = "https://github.com/binx-packages";

const ORDERS_PROTO = proto`syntax = "proto3";

service Orders {
  rpc Get(GetOrder) returns (Order);
}

message GetOrder { int64 id = 1; }
message Order { int64 id = 1; string city = 2; }`;

const PACKAGES: { id: string; label: string; text: string; add: string[]; after?: string; extra?: { file: string; code: string; lang: string }; code: string }[] = [
  {
    id: "postgres",
    label: "PostgreSQL",
    text: "A PostgreSQL client, written in BinX.",
    add: ["postgres"],
    code: bx`import postgres

type City {
  name: String
}

fn main() -> ! {
  let db = postgres.connect("postgres://binx:secret@localhost:5432/shop")

  let province = "QC"
  let cities: List[City] = db.query("select name from cities where province = {province}")

  for city in cities {
    print(city.name)
  }
}`,
  },
  {
    id: "mysql",
    label: "MySQL",
    text: "A MySQL and MariaDB client, written in BinX.",
    add: ["mysql"],
    code: bx`import mysql

type City {
  name: String
}

fn main() -> ! {
  let db = mysql.connect("mysql://binx:secret@localhost:3306/shop")

  let province = "QC"
  let cities: List[City] = db.query("select name from cities where province = {province}")

  for city in cities {
    print(city.name)
  }
}`,
  },
  {
    id: "redis",
    label: "Redis",
    text: "A Redis client, which also works with Valkey.",
    add: ["redis"],
    code: bx`import redis

fn main() -> ! {
  let r = redis.connect("redis://localhost:6379/0")?

  r.set("city", "Montreal")?
  r.incr("visits", 1)?
  print(r.get("city")? ?? "nobody")
}`,
  },
  {
    id: "grpc",
    label: "gRPC",
    text: "gRPC, gRPC-Web and Connect clients and servers, with typed code from your .proto files.",
    add: ["grpc", "protobuf"],
    after: "binx protoc orders.proto -o .           # writes orders_pb.bx, imported below",
    extra: { file: "orders.proto", code: ORDERS_PROTO, lang: "proto" },
    code: bx`import grpc
import orders_pb

fn get(_c: grpc.Context, r: orders_pb.GetOrder) -> orders_pb.Order! {
  if r.id != 12 {
    return NotFound("no order {r.id}")
  }
  orders_pb.Order(id: 12, city: "Montreal")
}

fn main() -> ! {
  orders_pb.add_orders(grpc.server(), orders_pb.OrdersServer(get: get)).serve(50051)?
}`,
  },
  {
    id: "rabbitmq",
    label: "RabbitMQ",
    text: "A RabbitMQ client, speaking AMQP 0-9-1.",
    add: ["rabbitmq"],
    code: bx`import rabbitmq

fn main() -> ! {
  let conn = rabbitmq.connect("amqp://guest:guest@localhost/")?
  let ch = conn.channel()?
  let _ = ch.declare_queue("emails", rabbitmq.queue().quorum())?

  ch.publish_confirmed("", "emails", rabbitmq.message("welcome, Léa").persistent())?

  let emails = ch.consume("emails", rabbitmq.consuming().prefetch(10))?
  match emails.next_within(5_000)? {
    some(d) -> {
      print(d.text())
      d.ack()?
    }
    none -> print("nothing in 5 seconds")
  }
}`,
  },
  {
    id: "nats",
    label: "NATS",
    text: "Core NATS, JetStream, and the key-value and object stores.",
    add: ["nats"],
    code: bx`import nats

fn main() -> ! {
  let nc = nats.connect("nats://localhost:4222")?

  let orders = nc.subscribe("orders.>")?
  nc.publish("orders.montreal", "a poutine")?

  match orders.next_within(1_000)? {
    some(m) -> print("{m.subject}: {m.text()}")
    none -> print("nothing in a second")
  }
}`,
  },
  {
    id: "sqs",
    label: "Amazon SQS",
    text: "Standard and FIFO queues: all 23 operations of SQS's API.",
    add: ["sqs"],
    code: bx`import sqs

fn main() -> ! {
  let q = sqs.connect()?
  let url = q.queue_url("emails")?

  q.send(url, "welcome lea@example.com")?

  for m in q.receive(url, sqs.receiving().wait(20_000))? {
    print(m.body)
    q.delete(url, m.receipt)?
  }
}`,
  },
  {
    id: "aws",
    label: "AWS",
    text: "Credentials and the region found as the AWS SDKs find them, and signed calls to any service.",
    add: ["aws"],
    code: bx`import aws

fn main() -> ! {
  let s = aws.session()?
  print(s.region)

  let queues = s.call_json("sqs", "AmazonSQS.ListQueues", "\{}")?
  print(queues)
}`,
  },
  {
    id: "mail",
    label: "Mail",
    text: "SMTP, Amazon SES, Postmark, Resend, SendGrid and more, behind one API.",
    add: ["mail"],
    code: bx`import mail

fn main() -> ! {
  let mailer = mail.smtp(mail.smtp_server("smtp.example.com", 587).login("lea", "secret"))

  let m = mail.message()
    .from("Café Montréal <bonjour@example.com>")
    .to("lea@example.com")
    .subject("Your receipt")
    .text("Merci, Léa!")

  let sent = mailer.send(m)?
  print("sent: {sent.message_id}")
}`,
  },
  {
    id: "queue",
    label: "Queues",
    text: "Background jobs that survive restarts, kept in PostgreSQL by default.",
    add: ["queue"],
    code: bx`import queue

fn send_receipt(j: queue.Job) -> ! {
  print("receipt sent to {j.payload}")
}

fn main() -> ! {
  let jobs = queue.on_postgres("postgres://shop:secret@localhost:5432/shop")?

  queue.push(jobs, queue.job("send_receipt", "lea@example.com"))?
  queue.worker(jobs).handle("send_receipt", send_receipt).run()?
}`,
  },
  {
    id: "migrate",
    label: "Migrations",
    text: "Database migrations on PostgreSQL, MySQL and SQLite.",
    add: ["migrate"],
    code: bx`import migrate

fn main() -> ! {
  let db = migrate.connect("postgres://binx:secret@localhost:5432/shop")
  let m = migrate.new(db, migrate.files("migrations"))

  m.up()
}`,
  },
  {
    id: "observe",
    label: "OpenTelemetry",
    text: "Prometheus metrics, and OpenTelemetry traces, metrics and logs.",
    add: ["observe"],
    code: bx`import http
import observe

fn app(req: http.Request) -> http.Response {
  http.text("Bonjour from {req.path}")
}

fn main() -> ! {
  observe.serve_metrics(9464)
  observe.from_env()
  http.serve(8080, observe.wrap(app))
}`,
  },
  {
    id: "regex",
    label: "Regex",
    text: "RE2's syntax, and a search time that grows only with the text.",
    add: ["regex"],
    code: bx`import regex

fn main() -> ! {
  let postal = regex.compile('[A-Z]\d[A-Z] ?\d[A-Z]\d')
  let text = "Montreal H2X 1Y4, Quebec G1R 4P5"

  for m in postal.find_all(text, -1) {
    print(m.text)
  }
}`,
  },
  {
    id: "xml",
    label: "XML",
    text: "Read documents of any size safely, with simple paths, and write them.",
    add: ["xml"],
    code: bx`import xml

fn main() -> ! {
  let doc = xml.parse_file("alert.xml")?
  print(doc.value("alert/info/headline") ?? "")

  for area in doc.values("alert/info/area/areaDesc") {
    print("  {area}")
  }
}`,
  },
  {
    id: "zip",
    label: "Zip",
    text: "Read, list, extract and write zip archives.",
    add: ["zip"],
    code: bx`import zip

fn main() -> ! {
  let archive = zip.open("feeds.zip")?

  for e in archive.entries {
    print("{e.name}: {e.size} bytes")
  }
  archive.close()?
}`,
  },
  {
    id: "zstd",
    label: "Zstandard",
    text: "Zstandard compression (RFC 8878), written in BinX.",
    add: ["zstd"],
    code: bx`import zstd

fn main() -> ! {
  let body = "from=Montreal to=Quebec kg=12".to_bytes()

  let small = zstd.compress(body)
  print("{body.len()} -> {small.len()} bytes, back: {zstd.decompress(small) == body}")
}`,
  },
];

// The shell lines for one package: binx init, then each binx add.
function setupLines(p: (typeof PACKAGES)[number]) {
  const lines = ["binx init                                # once per project: creates binx.json"];
  for (const name of p.add) lines.push(`binx add ${PKG.replace("https://", "")}/${name}`);
  return lines.join("\n");
}

// ================================================================ in the box

const BOX = [
  { name: "A web server", text: "HTTP and HTTPS, and a client whose calls read like sentences. Each connection is its own process.", href: "/docs/stdlib#http-an-http11-server" },
  { name: "SQLite", text: "A whole database inside your program. Nothing to install, nothing to run beside it.", href: "/docs/sqlite" },
  { name: "Money that adds up", text: "Exact Decimal numbers: 0.1 + 0.2 is 0.3, and a cent is never lost.", href: "/docs/language#decimal" },
  { name: ".env settings", text: "Passwords and addresses stay out of the code, and are checked when the program starts.", href: "/docs/stdlib#env-environment-variables-and-env-files" },
  { name: "Tests", text: "binx test, with coverage and benchmarks. The formatter is in the same tool.", href: "/docs/testing" },
  { name: "One file to deploy", text: "Build on your Mac for Linux. Copy one file to a $5 server and run it.", href: "/docs/deploying" },
];

// Each command prints nothing when it works, as here.
const DEPLOY = [
  { cmd: "binx build --target linux-x86_64 server.bx -o server", out: [] },
  { cmd: "scp server me@my-server:/opt/app/", out: [] },
  { cmd: "ssh me@my-server /opt/app/server", out: [] },
];

// ================================================================== AI-ready

// What binx skills install prints (the folder shortened to ~).
const AI_SETUP = [
  {
    cmd: "binx skills install",
    out: ["installed ~/.claude/skills/binx", "installed ~/.claude/skills/binx-tuning", "installed ~/.claude/skills/binx-from-php"],
    plain: true,
  },
  { cmd: "claude mcp add binx -- binx mcp", out: [] },
];

// ============================================================= sleep at night

const MEMORY = [
  {
    name: "Freed at the last use.",
    text: "Each value counts how many places use it, and is freed the moment nobody does. No garbage collector, so no pauses while it cleans up.",
    href: "/docs/memory#the-guarantees",
  },
  {
    name: "Nothing is shared.",
    text: "Each process has its own values, and a message is a copy. Two processes can't change the same data, and a crash frees everything it held.",
    href: "/docs/concurrency#crashes-stay-inside-their-process",
  },
  {
    name: "No ownership to learn.",
    text: "Pass a big list around for free: it's copied only when one side changes it. The price is one copy for each message you send.",
    href: "/docs/memory#what-it-costs-and-when",
  },
];

// What people ask before they trust a new language. "Not yet" is an answer too.
const QUESTIONS = [
  {
    ask: "Where does it run?",
    answer: "On Macs with Apple Silicon, and on Linux with ARM, Intel or AMD processors. Windows and Intel Macs come later.",
    href: "/docs/deploying",
    more: "Deploying",
  },
  {
    ask: "Does it work in my editor?",
    answer:
      "Yes: VS Code, Cursor, PhpStorm and the other JetBrains IDEs, Sublime Text, Neovim and Helix. Errors show as you type, and autocomplete knows your own types. Both come from the compiler itself, so your editor and your build always say the same.",
    href: "/docs/editors#setting-it-up",
    more: "Setting up your editor",
  },
  {
    ask: "How do I work with a database?",
    answer:
      "You write SQL, and the rows fill your own types. A value written inside the SQL travels apart from it, which is what stops SQL injection. BinX reads your migrations when it compiles, so a misspelled column stops the build. SQLite is built in; PostgreSQL and MySQL are packages, with pools and transactions. There is no ORM yet.",
    href: "/docs/databases",
    more: "Databases in BinX",
  },
  {
    ask: "What if there's no package for it?",
    answer:
      "Write one: a package is a git repository with a small binx.json. Every official package, the PostgreSQL and Kafka clients included, is written in BinX, so you can read how it's done.",
    href: "/docs/packages#making-a-package",
    more: "Making a package",
  },
  {
    ask: "Can I use a C library?",
    answer:
      "Yes. A package can bring C files and offer them as ordinary BinX functions, so whoever uses it never sees any C. BinX copies and checks what crosses over, and C that doesn't match its declaration doesn't compile. Your binx.json has to allow it, or can refuse C from every package.",
    href: "/docs/c-libraries",
    more: "Using C libraries",
  },
  {
    ask: "Can I trust a package?",
    answer: "A package can't reach the network, files or other programs unless your binx.json allows it, while building and while running. One that brings C code needs a permission of its own, because only the sandbox can hold C. Versions are locked, and can be signed.",
    href: "/docs/packages#permissions-what-a-package-can-reach",
    more: "Package permissions",
  },
  {
    ask: "When is BinX a good choice?",
    answer:
      "When you want code that's easy to read, many things happening at once, and one small file to deploy: APIs, real-time servers, workers, command-line tools. It isn't yet for Windows or phone apps, or for a project that needs a library nobody has written for BinX.",
    href: "/docs/use-cases",
    more: "What it's good for, and what it isn't",
  },
  {
    ask: "Is it free?",
    answer: "Yes. The compiler, the standard library and the packages are open source, under the Apache 2.0 license.",
    href: "https://github.com/binx-lang/compiler",
    more: "The code on GitHub",
  },
];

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

export default async function Home() {
  const [sites, million, chat, books, greet, others, packages] = await Promise.all([
    highlight(SITES),
    highlight(MILLION),
    highlight(CHAT),
    highlight(BOOKS),
    highlight(GREET),
    Promise.all(OTHER_LANGUAGES.map((o) => highlight(o.code, o.lang))),
    Promise.all(
      PACKAGES.map(async (p): Promise<PackageSample> => {
        const [setup, code, extra, then] = await Promise.all([
          highlight(setupLines(p), "sh"),
          highlight(p.code),
          p.extra ? highlight(p.extra.code, p.extra.lang) : Promise.resolve(""),
          p.after ? highlight(p.after, "sh") : Promise.resolve(""),
        ]);
        return {
          id: p.id,
          label: p.label,
          text: p.text,
          setup,
          code,
          extra: p.extra ? { file: p.extra.file, html: extra, then } : undefined,
          readme: `${PKG}/${p.add[0]}#readme`,
        };
      }),
    ),
  ]);
  const samples: Sample[] = OTHER_LANGUAGES.map((o, i) => ({ id: o.id, label: o.label, file: o.file, html: others[i] }));

  return (
    <main id="main" className="home">
      <HomeMotion />

      {/* ================================================================ hero */}
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="home-wrap text-center">
          <p className="home-launch home-in" style={{ "--d": "0ms" } as React.CSSProperties}>
            A new, open-source language
          </p>
          <h1 id="hero-title" className="home-display home-in" style={{ "--d": "80ms" } as React.CSSProperties}>
            {stop("Joyful to write.")}
            <br />
            {stop("Seriously fast.")}
          </h1>
          <p className="home-lede home-in mx-auto" style={{ "--d": "180ms" } as React.CSSProperties}>
            BinX is a language that&apos;s a pleasure to write, with the power to run millions of processes in very little memory.
          </p>
          <div className="home-in mt-10" style={{ "--d": "260ms" } as React.CSSProperties}>
            <InstallCommand />
            <div className="home-ways">
              <Link href="/playground" className="home-button home-button-primary">
                Try it in your browser
              </Link>
              <a href={RELEASE} className="home-button" target="_blank" rel="noreferrer">
                <Download className="size-4" aria-hidden="true" />
                Download
              </a>
            </div>
            <p className="home-systems">Compiles to native programs, for Macs with Apple Silicon and for Linux.</p>
            <p className="home-young">
              <Hammer className="size-5" aria-hidden="true" />
              <span>
                <strong>BinX is still in development,</strong> so some features may change.{" "}
                <Link href="/docs/stability">What to expect</Link>
                {" · "}
                <a href={REPORT} target="_blank" rel="noreferrer">
                  Found a bug? Tell us
                </a>
              </span>
            </p>
          </div>
        </div>

        <div className="home-stage">
          <Examples
            examples={[
              {
                file: "sites.bx",
                about: "a hundred websites checked at once",
                html: sites,
                result: <Terminal exchanges={VISITS} label="What the program prints" />,
                caption: "A hundred websites checked at once, each by a process of its own. The slowest one decides how long it takes, not all of them together.",
              },
              {
                file: "million.bx",
                about: "a million processes alive at once",
                html: million,
                result: <Terminal exchanges={ALIVE} label="What the program prints" />,
                caption: "A million processes, and the one that started them. Closing one channel wakes them all, and each one answers.",
              },
              {
                file: "chat.bx",
                about: "a chat room over WebSocket",
                html: chat,
                result: <ChatScene said={SAID} />,
                caption: (
                  <span>
                    A chat room&apos;s server, complete.{" "}
                    <a href={`${REPOSITORY}/blob/main/examples/servers/chat.bx`} target="_blank" rel="noreferrer" className="home-link">
                      With its page
                    </a>
                    , it&apos;s one file to run and open in two windows.
                  </span>
                ),
              },
              {
                file: "books.bx",
                about: "a JSON API with SQLite",
                html: books,
                result: <Terminal exchanges={REPLIES} label="What the server answers" />,
                caption: "A JSON API with SQLite, complete. Ask for a book that isn't there, and the answer is a 404, by itself.",
              },
            ]}
          />
        </div>
      </section>

      {/* =============================================================== story */}
      <section className="home-story" aria-labelledby="story-title">
        <div className="home-wrap home-story-grid">
          <figure className="home-story-photo home-story-creator">
            <Image src={creator} alt="The creator of BinX" placeholder="blur" unoptimized />
          </figure>
          <div>
            <h2 id="story-title" className="sr-only">
              Why BinX exists
            </h2>
            <Story teaser={<StoryTeaser />} rest={<StoryRest />} />
            <p className="home-signature">
              <LogoMark className="size-6" playful={false} />
              Why BinX exists, in its creator&apos;s words.{" "}
              <Link href="/about" className="home-link">
                The story and the cat
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ===================================================== simple to write */}
      <section className="home-section" aria-labelledby="simple-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="simple-title" className="home-title">
              {stop("You already know it.")}
            </h2>
            <p className="home-sub">
              Whatever you write today, BinX will feel like home: the same ideas, fewer symbols, and a compiler that finds the mistakes before your users do. Pick your
              language.
            </p>
          </header>
          <div className="mt-14" data-reveal="">
            <Compare samples={samples} binx={greet} />
          </div>
        </div>
      </section>

      {/* ============================================================== fast */}
      <section className="home-section home-band" aria-labelledby="fast-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="fast-title" className="home-title">
              {stop("Fast, with room to spare.")}
            </h2>
            <p className="home-sub">Measured on one Apple M1 laptop, with BinX&apos;s safety checks on. The code and the method are public, so you can run them yourself.</p>
          </header>

          <figure className="home-photo-zoom">
            <div className="home-photo-frame">
              <Image src={boardCloseup} alt="A Raspberry Pi board up close: its chips and the pins of its header." sizes="(min-width: 1152px) 72rem, 100vw" placeholder="blur" />
            </div>
            <figcaption>A Raspberry Pi, up close. BinX runs on a Pi 4 with 2 GB of memory and a 64-bit Linux.</figcaption>
          </figure>

          <div className="home-numbers">
            {NUMBERS.map((n) => {
              const max = Math.max(...n.bars.map((b) => b.value));
              return (
                <article key={n.figure} className="home-number" data-reveal="">
                  <h3>
                    <span className="home-figure">{n.figure}</span>
                    <span className="home-figure-label">{n.what}</span>
                  </h3>
                  <Bars rows={n.bars.map((b) => [b.name, b.value, b.note])} max={max} format={n.format} />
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

      {/* ================================================ caught at the build */}
      <section className="home-section" aria-labelledby="caught-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="caught-title" className="home-title">
              {stop("Mistakes stop at the build.")}
            </h2>
            <p className="home-sub">Before anything runs, BinX has read your SQL, and knows what every package can reach.</p>
          </header>
          <div className="home-caught">
            {CAUGHT.map((c) => (
              <article key={c.name} data-reveal="">
                <h3>{c.name}</h3>
                <p>{c.text}</p>
                <figure className="home-window home-window-small" aria-label={`What binx check says about ${c.file}`}>
                  <figcaption className="home-window-bar">$ binx check {c.file}</figcaption>
                  <pre className="home-code home-message" tabIndex={0}>
                    {c.message.split("\n").map((line, i) => (
                      <span key={i} className={/^error|^ +=/.test(line) ? "home-message-text" : undefined}>
                        {line.startsWith("error") ? <strong>error</strong> : null}
                        {line.replace(/^error/, "")}
                        {"\n"}
                      </span>
                    ))}
                  </pre>
                </figure>
                <Link href={c.href} className="home-link">
                  {c.more}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================== memory */}
      <section className="home-section" aria-labelledby="memory-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="memory-title" className="home-title">
              {stop("Memory looks after itself.")}
            </h2>
            <p className="home-sub">No garbage collector, and nothing to free by hand.</p>
          </header>
          <div className="home-calm" data-reveal="">
            {MEMORY.map((m) => (
              <div key={m.name}>
                <h3>{m.name}</h3>
                <p>{m.text}</p>
                <Link href={m.href} className="home-link">
                  How it works
                </Link>
              </div>
            ))}
          </div>
          <Banner
            title="How BinX manages memory"
            text="What is guaranteed, what it costs, and when each value is freed."
            href="/docs/memory"
            action="Read the details"
          />
        </div>
      </section>

      {/* ========================================================= in the box */}
      <section className="home-section home-band" aria-labelledby="box-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="box-title" className="home-title">
              {stop("Everything you need is in the box.")}
            </h2>
            <p className="home-sub">No framework to choose and no package to hunt for. The first day of a project goes to the project.</p>
          </header>

          <div className="home-box">
            <dl className="home-specs" data-reveal="">
              {BOX.map((b) => (
                <div key={b.name}>
                  <dt>
                    <Link href={b.href}>{b.name}</Link>
                  </dt>
                  <dd>{b.text}</dd>
                </div>
              ))}
            </dl>
            <div data-reveal="">
              <Terminal
                exchanges={DEPLOY}
                label="Deploying to a Linux server"
                title="Terminal"
                note="Nothing else goes on the server: no runtime, no packages, no containers unless you want one."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================== sleep at night */}
      <section className="home-calm-section" aria-labelledby="calm-title">
        <figure className="home-bleed">
          <Image src={lighthouse} alt="A lighthouse keeping its light on under a sky full of stars." sizes="100vw" placeholder="blur" />
        </figure>
        <div className="home-wrap home-section-after">
          <header className="home-head" data-reveal="">
            <h2 id="calm-title" className="home-title">
              {stop("Sleep at night.")}
            </h2>
            <p className="home-sub">Things go wrong in production. BinX keeps them small, visible and repeatable.</p>
          </header>
          <TopConsole start={topStart as Change[]} />
          <p className="home-top-note">
            A real run, second by second. The command <code>binx top</code> comes with BinX and looks into any program you build, while it runs.{" "}
            <Link href="/docs/cli#binx-top" className="home-link">
              All it can show
            </Link>
          </p>
          <div className="home-calm" data-reveal="">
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
          <Banner
            title="Built for systems that can't fail"
            text="Payments, telecom, control systems: add one line to binx.json, and a loop without a maximum, a queue without a size or a check turned off is an error. Each one says what to write instead."
            href="/docs/critical-mode"
            action="See the rules"
          />
        </div>
      </section>

      {/* ============================================================ lasting */}
      <section className="home-lasting" aria-labelledby="lasting-title">
        <div className="home-lasting-photo" aria-hidden="true">
          <Image src={stoneBridge} alt="" sizes="100vw" placeholder="blur" />
        </div>
        <div className="home-wrap home-lasting-text" data-reveal="">
          <h2 id="lasting-title" className="home-title home-title-left">
            {stop("Write it once, and it keeps compiling.")}
          </h2>
          <p>
            From version 1.0, code written for edition 2027 compiles, unchanged, with every future BinX. A change that would break code waits for a new edition, which you move to
            when you choose: <code>binx upgrade</code> shows what changes and fixes it for you. Packages on different editions work together in one program.
          </p>
          <p className="home-lasting-links">
            <Link href="/docs/critical-systems#the-compatibility-promise">The compatibility promise</Link>
            <Link href="/docs/language#editions">How editions work</Link>
          </p>
        </div>
      </section>

      {/* ======================================================== AI-ready */}
      <section className="home-section" aria-labelledby="ai-title">
        <div className="home-wrap home-split">
          <div data-reveal="">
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
          <div className="home-ai-scene" data-reveal="">
            <Image src={handsLaptop} alt="Hands typing on a laptop, in soft light." sizes="(min-width: 1024px) 34rem, 100vw" placeholder="blur" />
            <Terminal exchanges={AI_SETUP} label="Setting up Claude Code" title="Terminal" note="Any assistant that speaks MCP can use it." />
          </div>
        </div>
      </section>

      {/* ===================================================== what to build */}
      <section className="home-section home-band" aria-labelledby="build-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="build-title" className="home-title">
              What will you build?
            </h2>
            <p className="home-sub">Web APIs, real-time apps, workers and command-line tools. Pick a package to see how it&apos;s added and used.</p>
          </header>

          <div className="mt-12" data-reveal="">
            <PackagePicker packages={packages} />
          </div>
          <p className="mt-10 text-center">
            <Link href="/packages" className="home-link">
              Every package
            </Link>
          </p>

          <div className="home-powers">
            <article data-reveal="">
              <p className="home-power-figure">38&times;</p>
              <h3>Faster than COBOL, on COBOL&apos;s own data.</h3>
              <p>
                The cobol package reads mainframe records with the names from their copybook. 2 GB of them in 0.28 s, every check on; GnuCOBOL takes 10.9 s.
              </p>
              <a href={`${BENCH}/mainframe-records`} className="home-link" target="_blank" rel="noreferrer">
                bench/mainframe-records
              </a>
            </article>
            <article data-reveal="">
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

      {/* ======================================================== questions */}
      <section className="home-section" aria-labelledby="questions-title">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="questions-title" className="home-title">
              Good questions.
            </h2>
            <p className="home-sub">What people ask before they try a new language, and what it can&apos;t do yet.</p>
          </header>
          <dl className="home-specs home-questions" data-reveal="">
            {QUESTIONS.map((q) => (
              <div key={q.ask}>
                <dt>{q.ask}</dt>
                <dd>
                  {q.answer}{" "}
                  <Link href={q.href} className="home-link">
                    {q.more}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-14 text-center">
            <Link href="/faq" className="home-link">
              Every question
            </Link>
          </p>
        </div>
      </section>

      {/* ========================================================== closing */}
      <section className="home-close" aria-labelledby="close-title">
        <div className="home-wrap text-center" data-reveal="">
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

// =============================================================== benchmarks
// The full tables from the compiler's bench READMEs, behind a <details>.

const TABLES: { title: string; text: string; unit: string; source: string; rows: [string, number, string][]; format: (v: number) => string; lower?: boolean }[] = [
  {
    title: "JSON server",
    text: "The same JSON server in each language, on one Apple M1 Mac, 2,000 connections at once, best of 3 runs. Each BinX connection is its own process. Hand-written C, with one event loop per core and no safety checks, is still faster.",
    unit: "requests a second",
    source: "json-server",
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
    text: "One million processes alive at once, each waiting on a channel. A BinX process starts with a 256-byte stack that grows when needed. The middle of 7 runs.",
    unit: "peak memory",
    source: "million-processes",
    lower: true,
    rows: [
      ["BinX", 353, "0.85 s"],
      ["Rust + tokio", 501, "1.04 s"],
      ["Elixir", 2400, "2.99 s"],
      ["Go", 2500, "2.27 s"],
      ["Erlang/OTP", 2800, "2.39 s"],
    ],
    format: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} GB` : `${v} MB`),
  },
  {
    title: "Two million processes, in groups",
    text: "20,000 groups of 100 processes. Each process sends one answer on its group's own channel, and the group adds them up. The middle of 7 runs.",
    unit: "seconds",
    source: "process-groups",
    lower: true,
    rows: [
      ["BinX", 0.2, "94 MB"],
      ["Go", 0.45, "415 MB"],
      ["Rust + tokio", 0.55, "226 MB"],
      ["Elixir", 0.8, "401 MB"],
      ["Erlang/OTP", 0.87, "491 MB"],
    ],
    format: (v) => `${v.toFixed(2)} s`,
  },
  {
    title: "DNA reads",
    text: "Statistics for one million reads (318 MB). BinX's default build checks every addition for overflow and every index for bounds, which C and Rust's release builds skip; the tuned build skips them too, and ties C.",
    unit: "seconds",
    source: "dna-reads",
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
    source: "planets",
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
    text: "A million Int keys and 200,000 String keys. BinX's Map keeps a compact list of entries; C has no map, so its version carries a typical hand-written one.",
    unit: "seconds",
    source: "maps",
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
    source: "mainframe-records",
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
            <Bars rows={t.rows} max={max} format={t.format} small />
          </div>
        );
      })}
      <p className="home-tables-foot">
        Want more speed and fewer checks? <code>&quot;profile&quot;: &quot;rust&quot;</code> in <code>binx.json</code> turns off the same checks Rust skips, in
        your code only.{" "}
        <Link href="/docs/settings" className="home-link">
          Every setting
        </Link>
      </p>
    </div>
  );
}
