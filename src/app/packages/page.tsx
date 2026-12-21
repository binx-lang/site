import { Activity, ArrowRight, Database, Box, Clock, Cloud, Inbox, ListChecks, Dna, Globe, Landmark, Network, PackagePlus, Braces, Sigma, ShieldCheck, Zap } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { highlight } from "@/lib/markdown";

export const metadata: Metadata = { title: "Packages", description: "The BinX standard library, and packages from the community." };

const STD = [
  {
    name: "http",
    icon: Globe,
    text: "An HTTP/1.1 server. Every connection is its own process; malformed or oversized requests are refused.",
    use: `import http

fn route(req: http.Request) -> http.Response {
  http.text("Hello, {req.path}")
}

fn main() {
  http.serve(8080, route)
}`,
  },
  {
    name: "json",
    icon: Braces,
    text: "JSON encoding and decoding for your own types, with the code generated at compile time for each type.",
    use: `import json

type User {
  name: String
  age: Int
}

fn main() {
  print(json.encode(User(name: "Ana", age: 31)))
}`,
  },
  {
    name: "net",
    icon: Network,
    text: "TCP: listen, accept, read, write and close. Anything that can fail returns an optional.",
    use: `import net

fn handle(conn: net.Conn) {
  conn.write("hi")
  conn.close()
}

fn main() {
  match net.listen(9000) {
    none -> print("port 9000 is taken")
    some(server) -> {
      while true {
        match server.accept() {
          some(conn) -> spawn handle(conn)
          none -> continue
        }
      }
    }
  }
}`,
  },
  {
    name: "time",
    icon: Clock,
    text: "Clocks and waiting. time.sleep pauses only the calling process; the others keep running.",
    use: `import time

fn main() {
  let start = time.now_ms()
  time.sleep(100)
  print("waited {time.now_ms() - start} ms")
}`,
  },
  {
    name: "math",
    icon: Sigma,
    text: "Trigonometry, logarithms, powers and constants for Float numbers, straight from the system's math library.",
    use: `import math

fn main() {
  let r = 6371.0
  print("Earth's surface: {(4.0 * math.pi() * r * r).round()} km²")
  print("log2(1024) = {math.log2(1024.0)}")
}`,
  },
];

export default async function PackagesPage() {
  const samples = await Promise.all(STD.map((m) => highlight(m.use)));
  const addCmd = await highlight(
    `binx init                              # creates binx.json
binx add github.com/acme/money         # newest version
binx add github.com/acme/money@1.2.0   # 1.2.0 or a newer 1.x
binx add ../money                      # a folder next to yours
binx update                            # newest, same major version
binx remove money`,
    "sh",
  );
  const bioCode = await highlight(`import bio
import fs

fn main() {
  match count("reads.fastq.gz") {
    ok(n) -> print("{n} reads")
    err(e) -> print("error: {e.message}")
  }
}

fn count(path: String) -> Int! {
  let f = fs.open(path)?
  var n = 0
  while true {
    match bio.next_fastq(f)? {
      some(r) -> {
        n++
        print("{r.id()}: GC {(bio.gc_content(r.seq) * 100.0).fixed(1)}%")
      }
      none -> break
    }
  }
  fs.close(f)?
  n
}`);
  const cobolCode = await highlight(`import cobol
import fs

fn report(path: String) -> ! {
  let layout = cobol.copybook(fs.read("customer.cpy")?)?
  let name = layout.field("CUST-NAME")?
  let balance = layout.field("BALANCE")?
  let f = fs.open(path)?
  while true {
    let rec = match f.read_block(layout.size)? {
      some(r) -> r
      none -> break
    }
    print("{cobol.text(rec, name)}: {cobol.number(rec, balance)}")
  }
  f.close()?
}`);
  const postgresCode = await highlight(`import postgres

fn report(url: String) -> ! {
  // Ten connections, shared by every process.
  let db = postgres.pool(url, 10)

  for row in db.query("select name, population from cities where province = $1", ["QC"]) {
    print("{row.string("name") ?? "?"}: {row.int("population") ?? 0}")
  }

  // Both updates, or neither.
  db.transaction(fn(tx) -> ! {
    tx.exec("update cities set visited = $1 where name = $2", ["true", "Montreal"])
    tx.exec("insert into visits (city) values ($1)", ["Montreal"])
  })
}`);
  const observeCode = await highlight(`import http
import observe

fn main() {
  // Prometheus scrapes :9464/metrics.
  observe.serve_metrics(9464)

  // Traces, metrics and logs to
  // OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318
  observe.from_env()

  // A span and metrics for every request; the trace
  // follows the request into every process it starts.
  http.serve(8080, observe.wrap(app))
}

fn charge(order: Order) -> ! {
  let s = observe.span("charge card").attr("city", "montreal")
  observe.count_with("orders_total", ["city", "montreal"], 1)
  // Linked to the trace: its ids go with the record.
  observe.info("card charged")
  s.end()
}`);
  const queueCode = await highlight(`import json
import queue

type Order {
  id: Int
  email: String
}

fn send_receipt(j: queue.Job) -> ! {
  let order: Order? = json.decode(j.payload)
  match order {
    some(o) -> print("receipt for order {o.id} sent to {o.email}")
    none -> return Invalid("not an order: {j.payload}")
  }
}

fn main() -> ! {
  let jobs = queue.on_postgres("postgres://shop:secret@localhost:5432/shop")?

  // Where the order is taken:
  queue.push(jobs, queue.job("send_receipt", json.encode(Order(1042, "lea@example.com"))))?

  // In the worker program (or the same one):
  queue.worker(jobs).handle("send_receipt", send_receipt).run()?
}`);
  const redisCode = await highlight(`import redis

fn main() -> ! {
  // One pool, shared by every process.
  let r = redis.pool("redis://:secret@localhost:6379", 10)?

  r.set_for("session:42", "ana", 3_600_000)?
  r.incr("visits", 1)?

  // One round trip for many commands.
  r.pipeline()
    .add(["ZINCRBY", "top", "1", "Mount Royal"])
    .add(["EXPIRE", "top", "86400"])
    .run()?

  // A cluster follows its slots as they move.
  let c = redis.cluster(["redis://:secret@10.0.0.1:6379"], 10)?
  c.set("user:\\{42\\}:name", "Ana")?
}`);
  const mysqlCode = await highlight(`import mysql

fn main() -> ! {
  // A primary and its replica, in one address; 10 connections.
  let address = "mysql://app:secret@db-1,db-2/shop?ssl_mode=require"
  let db = mysql.pool(address, 10)

  // Values never become SQL: no injection.
  for row in db.query("select name from cities where province = ?", ["QC"]) {
    print(row.string("name") ?? "?")
  }

  // Commits if it succeeds, rolls back if it fails.
  db.transaction(fn(tx) -> ! {
    tx.exec("update stock set quantity = quantity - 1 where id = ?", ["7"])
  })
}`);
  const sqsCode = await highlight(`import sqs

fn main() -> ! {
  // Region and credentials as the AWS SDKs find them.
  let q = sqs.connect()?
  let url = q.queue_url("emails")?

  let from_montreal = sqs.sending()
    .attribute("city", sqs.text_attribute("Montreal"))
  q.send_with(url, "ana@example.com", from_montreal)?

  // Long polling: answers as soon as a message arrives.
  for m in q.receive(url, sqs.receiving().max(10).wait(20_000))? {
    print("{m.body} from {m.text("city") ?? "?"}")
    q.delete(url, m.receipt)?
  }
}`);
  const queueRedisCode = await highlight(`import queue
import queue_redis

fn main() -> ! {
  // Redis, Valkey or a Redis Cluster: the rest is the same queue.
  let jobs = queue_redis.on_redis("redis://localhost:6379")?

  queue.push(jobs, queue.job("send_receipt", "1042").delay(60_000))?
  queue.worker(jobs).handle("send_receipt", send_receipt).run()?
}`);
  const queueMysqlCode = await highlight(`import mysql
import queue
import queue_mysql

fn main() -> ! {
  let db = mysql.pool("mysql://shop:secret@localhost:3306/shop", 8)?
  queue_mysql.install(db)?

  // The order and its receipt job: both saved, or neither.
  db.transaction(fn(tx: mysql.Conn) -> ! {
    tx.exec("insert into orders (id, city) values (?, ?)", ["1042", "Montreal"])?
    queue.push(queue_mysql.store(tx), queue.job("send_receipt", "1042"))?
  })?
}`);
  const brokersCode = await highlight(`import queue
import queue_sqs

fn main() -> ! {
  // Or queue_beanstalkd.on_beanstalkd(url), queue_rabbitmq.on_rabbitmq(url),
  // queue_nats.on_nats(url): the job code doesn't change.
  let jobs = queue_sqs.on_sqs()?

  queue.push(jobs, queue.job("send_receipt", "1042").delay(20 * 60_000))?
  queue.worker(jobs).handle("send_receipt", send_receipt).run()?
}`);
  const migrateCode = await highlight(`import migrate

fn main() -> ! {
  let db = migrate.connect("postgres://binx:secret@localhost:5432/shop")?
  let m = migrate.new(db, migrate.files("migrations")?)?

  m.up()?
}`);
  const natsCode = await highlight(`import nats

fn main() -> ! {
  let nc = nats.connect("nats://localhost:4222")?

  // Publish and subscribe...
  let orders = nc.subscribe("orders.>")?
  nc.publish("orders.montreal", "a poutine")?
  match orders.next_within(1_000)? {
    some(m) -> print("{m.subject}: {m.text()}")
    none -> print("nothing in a second")
  }

  // ...or keep messages in JetStream, and work through them.
  let js = nats.jetstream(nc)
  let _ = js.create_or_update_stream(nats.stream("ORDERS", ["orders.>"]))?
  let _ = js.create_or_update_consumer("ORDERS", nats.consumer("workers"))?
  for m in js.fetch("ORDERS", "workers", 10, 2_000)? {
    print(m.text())
    m.ack()?
  }

  nc.close()
}`);
  const grpcCode = await highlight(`// binx protoc proto/shop/v1/orders.proto -I proto -o src
import grpc
import orders_pb

fn get(_c: grpc.Context, r: orders_pb.GetOrder) -> orders_pb.Order! {
  if r.id != 12 {
    return NotFound("no order {r.id}")
  }
  orders_pb.Order(id: 12, city: "Montreal")
}

fn main() -> ! {
  orders_pb.add_orders(grpc.server(), orders_pb.OrdersServer(get: get, watch: watch))
    .health()
    .reflection([orders_pb.file_descriptor()])
    .serve(50051)?
}

// Elsewhere, a client:
let api = orders_pb.orders_client(grpc.connect("orders.internal:50051")?)
let order = api.with_timeout(2_000).get(orders_pb.GetOrder(id: 12))?`);
  const textCode = await highlight(`import text

fn main() -> ! {
  print(text.matches("Montréal", "MONTREAL"))          // true
  print(text.fold_accents("Trois-Rivières, Lévis"))   // Trois-Rivieres, Levis
  let best = text.match_language("fr-CA,fr;q=0.9,en;q=0.5", ["en", "fr"])
  print(best.tag.text())                               // fr
}`, "binx");
  const zstdCode = await highlight(`import fs
import zstd

fn main() -> ! {
  let data = fs.read_bytes("deliveries-montreal.csv")
  let packed = zstd.compress_level(data, 9)
  print("{data.len()} bytes, {packed.len()} packed")   // 380186 bytes, 115655 packed
  let back = zstd.decompress(packed)
  print("same: {back == data}")
}`, "binx");
  const mailCode = await highlight(`import mail

fn main() -> ! {
  let mailer = mail.smtp(mail.smtp_server("smtp.bixi.example", 587).login("lea", "montreal-2026"))

  let m = mail.message()
    .from("Bixi Montréal <recus@bixi.example>")
    .to("Léa Tremblay <lea@example.com>")
    .subject("Votre reçu")
    .text("Merci, Léa!")
    .html("<p>Merci, <b>Léa</b>!</p>")
    .attach_file("receipts/1043.pdf")?

  let sent = mailer.send(m)?
  print("sent: {sent.message_id}")
}`);
  const rabbitmqCode = await highlight(`import rabbitmq

fn main() -> ! {
  // Opened again by itself if the connection is lost.
  let conn = rabbitmq.connect("amqp://localhost/?recover=true")?
  let ch = conn.channel()?
  let _ = ch.declare_queue("emails", rabbitmq.queue().quorum())?

  // Published, and confirmed by RabbitMQ...
  ch.publish_confirmed("", "emails", rabbitmq.message("ana@example.com"))?

  // ...then taken by a worker.
  let emails = ch.consume("emails", rabbitmq.consuming().prefetch(10))?
  for d in emails.deliveries {
    print(d.text())
    d.ack()?
  }
}`);
  const beanstalkdCode = await highlight(`import beanstalkd

fn main() -> ! {
  let q = beanstalkd.connect("beanstalk://localhost:11300")?

  // A producer puts jobs in a tube...
  q.put("emails", "ana@example.com")?

  // ...and a worker takes them, one at a time.
  q.watch(["emails"])?
  match q.reserve_within(5_000)? {
    some(job) -> {
      print(job.text())
      q.delete(job.id)?
    }
    none -> print("nothing in 5 seconds")
  }
}`);
  const useCode = await highlight(`import money

fn main() {
  print(money.with_tax(1250))
}`);
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-muted-foreground text-sm">Project</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Packages</h1>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg leading-8">
        BinX keeps its core small: general building blocks live in the standard library, and anything specialized, such as DNA analysis, COBOL records or a
        database driver, is a package you import. Only what your program uses ends up in the binary.
      </p>

      <h2 id="standard-library" className="mt-14 text-xl font-semibold">Standard library</h2>
      <p className="text-muted-foreground mt-2 text-sm">Ships with BinX. Nothing to install: just <code className="font-mono">import</code> it.</p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {STD.map((m, i) => (
          <section key={m.name} className="flex flex-col overflow-hidden rounded-2xl border">
            <div className="p-5">
              <div className="flex items-center gap-2.5">
                <m.icon className="text-brand size-4" />
                <h3 className="font-mono font-semibold">{m.name}</h3>
                <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 text-xs">built in</span>
              </div>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{m.text}</p>
            </div>
            <div
              className="bg-code mt-auto overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 [&_pre]:!bg-transparent"
              dangerouslySetInnerHTML={{ __html: samples[i] }}
            />
          </section>
        ))}
      </div>
      <Link href="/docs/stdlib" className="text-brand mt-5 inline-flex items-center gap-1 text-sm font-medium">
        Full standard library reference <ArrowRight className="size-4" />
      </Link>

      <h2 id="official-packages" className="mt-16 text-xl font-semibold">Official packages</h2>
      <p className="text-muted-foreground mt-2 text-sm">Maintained with BinX, tested to 100% coverage. Add one with <code className="font-mono">binx add</code>.</p>
      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Dna className="text-brand size-4" />
            <h3 className="font-mono font-semibold">bio</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/bio</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            DNA sequencing files and the basics around them: FASTQ and FASTA readers (plain or gzip, one read at a time so memory stays flat), reverse
            complement, GC content, Phred qualities and 2-bit k-mer codes. Every malformed file is an error that names the read and what was wrong.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Statistics over one million reads (318 MB), in a checked BinX build: level with Rust&apos;s noodles library, 6% faster than Rust&apos;s standard
            library and within 5% of C, in the same 35 MB of memory.
          </p>
          <Link href="/science" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            BinX for science <ArrowRight className="size-4" />
          </Link>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: bioCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Landmark className="text-brand size-4" />
            <h3 className="font-mono font-semibold">cobol</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/cobol</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Mainframe records as they are: copybooks (fields by name, fixed or free format), packed decimals (COMP-3), big-endian binary (COMP), zoned
            digits and EBCDIC text, read into exact <code className="font-mono">Decimal</code> values. Bad packed data stops the program with a message, as
            it stops a mainframe, instead of becoming a wrong total.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Totalling 2 GB of mainframe records (21.5 million): 0.28 s in a BinX build with every check on, 10.79 s in GnuCOBOL, with the same totals. 38 times
            faster.
          </p>
          <Link href="/roadmap" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The COBOL replacement plan <ArrowRight className="size-4" />
          </Link>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: cobolCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Database className="text-brand size-4" />
            <h3 className="font-mono font-semibold">postgres</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/postgres</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A PostgreSQL client written in BinX: a pool shared by many processes, transactions that can&apos;t be left open, prepared statements with
            binary results, COPY, LISTEN/NOTIFY, time limits and cancelling. Values travel apart from the SQL, so there&apos;s no SQL injection, and NULL
            is <code className="font-mono">none</code>.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Logs in with SCRAM-SHA-256 (the password never crosses the network), MD5 or a password, and TLS certificates are always checked. Failures have a
            kind (<code className="font-mono">Conflict</code> for a duplicate, <code className="font-mono">Unauthorized</code> for a wrong password).
            Several servers in one address follow a failover or send reads to standbys, and{" "}
            <code className="font-mono">postgres.shards</code> spreads rows over databases by a key. Tested against PostgreSQL 14 to 18, every line covered.
          </p>
          <a href="https://github.com/binx-packages/postgres" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The postgres package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: postgresCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Activity className="text-brand size-4" />
            <h3 className="font-mono font-semibold">observe</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/observe</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Prometheus metrics, and OpenTelemetry traces, metrics and logs, written in BinX. Every request gets a span joined to the caller&apos;s trace (W3C{" "}
            <code className="font-mono">traceparent</code>) and request metrics by route, and the trace follows the request into every process it starts,
            with no parameter to pass along. Log lines written in a span carry its trace, and metrics reach backends that don&apos;t scrape (cumulative
            or delta).
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            The program&apos;s own health comes from the scheduler: processes alive, started, crashed and waiting for a turn. A collector that&apos;s down
            never slows the program: spans, metrics and log records are retried, then dropped and counted. Every line covered, tested under a failing network, then against a real
            OpenTelemetry Collector and Prometheus&apos;s <code className="font-mono">promtool</code>.
          </p>
          <a href="https://github.com/binx-packages/observe" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The observe package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: observeCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <ListChecks className="text-brand size-4" />
            <h3 className="font-mono font-semibold">queue</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/queue</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Background jobs that survive restarts, stored in PostgreSQL, MySQL, SQLite or Redis, like Laravel&apos;s queues, Elixir&apos;s Oban and Go&apos;s River. A job
            pushed inside a transaction exists only if the transaction commits, workers wake the moment it&apos;s pushed, and two workers never take the
            same job.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Failed jobs are tried again, waiting longer each time, and set aside as dead after their last try, never lost. Unique jobs, delays,
            priorities, time limits and cron schedules that run once however many workers there are. Each job runs in its own process, and its trace
            joins the request that pushed it. Every line covered, against PostgreSQL 14 to 18.
          </p>
          <a href="https://github.com/binx-packages/queue" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The queue package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: queueCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Zap className="text-brand size-4" />
            <h3 className="font-mono font-semibold">redis</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/redis</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A Redis and Valkey client written in BinX: RESP3, TLS and ACL users, every command through{" "}
            <code className="font-mono">do</code> and typed helpers for the common ones, pipelines, transactions with{" "}
            <code className="font-mono">watch</code>, scripts, streams with consumer groups, and pub/sub that reconnects by itself.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A pool shared by every process, Sentinel that follows failovers, and Cluster that follows slots as they move (MOVED, ASK, pipelines split
            between nodes, sharded channels, reads from replicas), a Ring for caches spread over servers, and client-side caching that answers repeated
            reads from memory, kept right by Redis. A connection that misses its time limit is closed, so a late answer can never be read as the next
            command&apos;s. Every line covered, against Redis 6.2 to 8 and Valkey 8.
          </p>
          <a href="https://github.com/binx-packages/redis" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The redis package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: redisCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Database className="text-brand size-4" />
            <h3 className="font-mono font-semibold">mysql</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/mysql</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A MySQL and MariaDB client written in BinX, with the same API as <code className="font-mono">postgres</code>: every password login
            (MySQL 8&apos;s fast login, and the server&apos;s RSA key when there&apos;s no TLS), TLS with certificates always checked, values sent apart
            from the SQL, transactions that can&apos;t be left open, prepared statements and failures with a kind.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A pool shared by every process, a primary and its replicas in one address, shards that spread rows over databases by a key, time limits
            that cancel the query on the server, and traces for OpenTelemetry. Every line covered, against MySQL 8.0 to 9 and MariaDB 10.6 to 11.8.
          </p>
          <a href="https://github.com/binx-packages/mysql" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The mysql package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: mysqlCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Cloud className="text-brand size-4" />
            <h3 className="font-mono font-semibold">sqs</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/sqs</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Amazon SQS, written in BinX: all 23 operations of its API, standard and FIFO queues, attributes, batches, long polling, dead-letter queues
            and moving their messages back. Every message&apos;s MD5 is checked, body and attributes, so a message changed on the way is never read.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Built on <a href="https://github.com/binx-packages/aws" className="text-foreground font-medium">aws</a>, which finds credentials and the region
            as the AWS SDKs do (environment, profiles, roles, web identity, SSO, ECS, EKS, EC2), keeps temporary credentials fresh, and signs requests,
            checked against AWS&apos;s own examples. Every line covered, against ElasticMQ 1.6 and 1.7.
          </p>
          <a href="https://github.com/binx-packages/sqs" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The sqs package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: sqsCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Inbox className="text-brand size-4" />
            <h3 className="font-mono font-semibold">beanstalkd</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs whitespace-nowrap">binx add github.com/binx-packages/beanstalkd</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A Beanstalkd client written in BinX: every command (put, reserve, release, bury, kick, peek, stats, pausing tubes), names checked so a tube
            can never add a second command, and failures with a kind.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A pool that every process shares for putting and looking, a worker&apos;s own connection for reserving, time limits, and traces for
            OpenTelemetry. Every line covered, against Beanstalkd 1.12 and 1.13.
          </p>
          <a href="https://github.com/binx-packages/beanstalkd" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The beanstalkd package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: beanstalkdCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Inbox className="text-brand size-4" />
            <h3 className="font-mono font-semibold">rabbitmq</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs whitespace-nowrap">binx add github.com/binx-packages/rabbitmq</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A RabbitMQ client written in BinX: AMQP 0-9-1 with exchanges, quorum queues and streams, publisher confirms, transactions, TLS with client
            certificates, and failures with a kind.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Automatic recovery: a lost connection opens again by itself, with its channels, queues, bindings and consumers set up as before. One
            connection shared by many processes, time limits, and traces for OpenTelemetry. Every line covered, against RabbitMQ 4.3 and 4.4.
          </p>
          <a href="https://github.com/binx-packages/rabbitmq" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The rabbitmq package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: rabbitmqCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Zap className="text-brand size-4" />
            <h3 className="font-mono font-semibold">queue-redis</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs whitespace-nowrap">binx add github.com/binx-packages/queue-redis</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            The queue&apos;s jobs in Redis, Valkey or a Redis Cluster, with the same API as on PostgreSQL: switching is one line. Every change to a job is one Lua script, so two workers never take the same job, and workers wake the moment a job is pushed, through pub/sub.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Passes the queue&apos;s own store test, the one every backend must pass. Every line covered, against Redis 6.2, 7.2, 7.4 and 8, Valkey 8, and a three-node cluster.
          </p>
          <a href="https://github.com/binx-packages/queue-redis" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The queue-redis package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: queueRedisCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Database className="text-brand size-4" />
            <h3 className="font-mono font-semibold">queue-mysql</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs whitespace-nowrap">binx add github.com/binx-packages/queue-mysql</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            The queue&apos;s jobs in MySQL or MariaDB: taken with <code>SKIP LOCKED</code>, so workers never wait on each other, and pushed inside your own transaction, so a job exists only if the order it belongs to was saved.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Passes the queue&apos;s own store test. Every line covered, against MySQL 8.0, 8.4 and 9, and MariaDB 10.6, 10.11, 11.4 and 11.8.
          </p>
          <a href="https://github.com/binx-packages/queue-mysql" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The queue-mysql package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: queueMysqlCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Network className="text-brand size-4" />
            <h3 className="font-mono font-semibold">queue on a message broker</h3>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            The same queue on <a href="https://github.com/binx-packages/queue-sqs" className="text-brand">Amazon SQS</a>, <a href="https://github.com/binx-packages/queue-beanstalkd" className="text-brand">Beanstalkd</a>, <a href="https://github.com/binx-packages/queue-rabbitmq" className="text-brand">RabbitMQ</a> or <a href="https://github.com/binx-packages/queue-nats" className="text-brand">NATS JetStream</a>, each its own package. Delays of any length (past SQS&apos;s 15 minutes, on RabbitMQ without plugins), retries with their count, dead jobs kept with their error, and a stuck job given back after its own time limit.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Each passes the queue&apos;s broker test, with every line covered, against ElasticMQ 1.6 and 1.7, Beanstalkd 1.12 and 1.13, RabbitMQ 4.3 and 4.4, and NATS 2.10 to 2.12. What a broker can&apos;t do (looking a job up by id, listing jobs) is said plainly in its guide.
          </p>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: brokersCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Database className="text-brand size-4" />
            <h3 className="font-mono font-semibold">migrate</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/migrate</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Database migrations on PostgreSQL, MySQL, MariaDB and SQLite, like Laravel&apos;s migrations and Go&apos;s goose: SQL files or BinX functions, up, down, rollback by batch, fresh, status, seeders, schema dumps and squashing.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Each migration runs in a transaction where the database allows it, and a lock keeps two servers deploying at once from running the same one twice. Every line covered, against PostgreSQL 14 to 18, MySQL 8.0, 8.4 and 9, and MariaDB 10.6 to 11.8.
          </p>
          <a href="https://github.com/binx-packages/migrate" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The migrate package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: migrateCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Network className="text-brand size-4" />
            <h3 className="font-mono font-semibold">nats</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/nats</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            A NATS client written in BinX: publish and subscribe, request and reply, JetStream streams and consumers, ordered and push consumers, the key-value and object stores, and services. Logs in with a token, a user and password, NKeys or a <code className="font-mono">.creds</code> file, over TLS.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Reconnects on its own, keeping what was published meanwhile, and follows the servers its cluster announces, like the Go and Rust clients. Every line covered, against NATS 2.10, 2.11 and 2.12.
          </p>
          <a href="https://github.com/binx-packages/nats" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The nats package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: natsCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Inbox className="text-brand size-4" />
            <h3 className="font-mono font-semibold">mail</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs">binx add github.com/binx-packages/mail</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Sending email, written in BinX: a message built once and sent by SMTP, Amazon SES, Mailgun, Postmark, Resend, SendGrid, Mailchimp Transactional, Brevo, Mailjet, SparkPost, MailerSend, Gmail or Microsoft 365, with failover between them, set up from <code className="font-mono">.env</code> with Laravel&apos;s variable names. Bodies from HTML, text or Markdown files with Blade-style placeholders, attachments, inline images, DKIM signatures (RSA and Ed25519).
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Each provider&apos;s extras where it has them: its templates, sending later, open and click tracking, test mode, suppression lists, and webhooks read into one event type after checking each provider&apos;s signature. Messages can go through the queue, inside the same database transaction as your data, and a fake mailer records them in tests. Every line covered.
          </p>
          <a href="https://github.com/binx-packages/mail" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The mail package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: mailCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Network className="text-brand size-4" />
            <h3 className="font-mono font-semibold">grpc and protobuf</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs whitespace-nowrap">binx add github.com/binx-packages/grpc</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            gRPC and Protocol Buffers, written in BinX, HTTP/2 included. <code className="font-mono">binx protoc</code>, built into the compiler, turns your{" "}
            <code className="font-mono">.proto</code> files into typed messages, clients and servers, byte for byte as Google&apos;s protoc.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Unary and streaming calls, TLS and mutual TLS, deadlines, metadata, compression, interceptors, retries, load balancing, keepalive, graceful stop,
            and the health and reflection services grpcurl and Postman use. gRPC&apos;s official interop tests pass both ways against Google&apos;s Go
            implementation, and every line is covered.
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <a href="https://github.com/binx-packages/grpc" className="text-brand inline-flex items-center gap-1 text-sm font-medium">
              The grpc package <ArrowRight className="size-4" />
            </a>
            <a href="https://github.com/binx-packages/protobuf" className="text-brand inline-flex items-center gap-1 text-sm font-medium">
              The protobuf package <ArrowRight className="size-4" />
            </a>
            <Link href="/docs/protobuf" className="text-brand inline-flex items-center gap-1 text-sm font-medium">
              Protocol Buffers guide <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: grpcCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Box className="text-brand size-4" />
            <h3 className="font-mono font-semibold">zstd, lz4 and snappy</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs whitespace-nowrap">binx add github.com/binx-packages/zstd</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            The compression formats of Kafka, databases and file formats, written in BinX: Zstandard with every level and dictionaries, LZ4 frames and blocks,
            Snappy&apos;s raw, framed and xerial forms. What they write, the reference tools and Go&apos;s libraries read, and the other way round.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Checked against facebook/zstd&apos;s golden files and hostile input, with limits on how much a frame may expand. Every line covered.
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <a href="https://github.com/binx-packages/zstd" className="text-brand inline-flex items-center gap-1 text-sm font-medium">
              zstd <ArrowRight className="size-4" />
            </a>
            <a href="https://github.com/binx-packages/lz4" className="text-brand inline-flex items-center gap-1 text-sm font-medium">
              lz4 <ArrowRight className="size-4" />
            </a>
            <a href="https://github.com/binx-packages/snappy" className="text-brand inline-flex items-center gap-1 text-sm font-medium">
              snappy <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: zstdCode }}
        />
      </section>

      <section className="mt-6 grid overflow-hidden rounded-2xl border lg:grid-cols-[1fr_1.2fr]">
        <div className="p-6">
          <div className="flex items-center gap-2.5">
            <Globe className="text-brand size-4" />
            <h3 className="font-mono font-semibold">text</h3>
            <span className="text-muted-foreground ms-auto rounded-full border px-2 py-0.5 font-mono text-xs whitespace-nowrap">binx add github.com/binx-packages/text</span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Unicode text, written in BinX, from Unicode 18 and CLDR 49: the four normalization forms, case folding with Turkish and Lithuanian rules, accents
            removed for search so &ldquo;Montréal&rdquo; finds &ldquo;Montreal&rdquo;, and graphemes, words and sentences split as Unicode says.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Languages too: BCP 47 tags, the best language for an Accept-Language header (fr-CA gets fr), numbers and money as each locale writes them
            (&ldquo;1 234,56 $&rdquo; in Quebec), and plurals. Passes every one of Unicode&apos;s and CLDR&apos;s test files; every line covered.
          </p>
          <a href="https://github.com/binx-packages/text" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            The text package <ArrowRight className="size-4" />
          </a>
        </div>
        <div
          className="bg-code overflow-x-auto border-t px-5 py-4 font-mono text-[12.5px] leading-6 lg:border-t-0 lg:border-l [&_pre]:!bg-transparent"
          dangerouslySetInnerHTML={{ __html: textCode }}
        />
      </section>

      <h2 id="community-packages" className="mt-16 text-xl font-semibold">Community packages</h2>
      <div className="mt-6 grid gap-8 rounded-2xl border p-6 sm:p-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <PackagePlus className="text-brand size-5" />
            <p className="font-semibold">Add a package from any git repository</p>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Like Composer, without a package server: packages come straight from GitHub, GitLab or your own git server, as in Go.{" "}
            <code className="font-mono">binx.json</code> lists your dependencies, and <code className="font-mono">binx.lock</code> pins the exact commit and a
            SHA-256 checksum of each, so every build gets the same code.
          </p>
          <p className="text-muted-foreground mt-3 text-sm leading-6">
            Versions are git tags. When two packages need the same one, BinX uses the highest version either asked for, never a newer one nobody tested.
          </p>
          <div className="mt-4 flex items-start gap-2.5">
            <ShieldCheck className="text-brand mt-0.5 size-4 shrink-0" />
            <p className="text-muted-foreground text-sm leading-6">
              <span className="text-foreground font-medium">Safer than npm or Composer:</span> packages can&apos;t declare their own system calls, so a package
              can only reach your computer through the standard library&apos;s checked doors. A tag moved upstream or a changed download stops the build.
            </p>
          </div>
          <Link href="/docs/packages" className="text-brand mt-4 inline-flex items-center gap-1 text-sm font-medium">
            How packages work <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="space-y-4">
          <div>
            <p className="text-muted-foreground mb-2 flex items-center gap-2 text-xs">
              <Box className="size-3.5" /> Commands
            </p>
            <div
              className="bg-code overflow-x-auto rounded-xl border px-5 py-4 font-mono text-[12.5px] leading-6 [&_pre]:!bg-transparent"
              dangerouslySetInnerHTML={{ __html: addCmd }}
            />
          </div>
          <div>
            <p className="text-muted-foreground mb-2 text-xs">Then import it like any module</p>
            <div
              className="bg-code overflow-x-auto rounded-xl border px-5 py-4 font-mono text-[12.5px] leading-6 [&_pre]:!bg-transparent"
              dangerouslySetInnerHTML={{ __html: useCode }}
            />
          </div>
        </div>
      </div>
      <p className="text-muted-foreground mt-4 text-sm">
        A searchable index of community packages will be listed here. Until then, packages are shared by their repository address.
      </p>
    </main>
  );
}
