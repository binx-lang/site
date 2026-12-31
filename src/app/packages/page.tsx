import { Grid3x3, Shrink, Activity, Eye, Asterisk, Calculator, FolderTree, Gauge, Archive, ArrowDownAZ, ArrowRight, CaseSensitive, Box, Braces, CalendarClock, Clock, Cloud, Database, Dna, FileArchive, FileCode, FileCog, FileDiff, FileSliders, FileText, Fingerprint, Globe, Hash, ImageIcon, Inbox, KeyRound, Landmark, Languages, ListChecks, Lock, LogIn, MemoryStick, Network, Package, Palette, Regex, ScrollText, ShieldBan, Sigma, Smartphone, SquareTerminal, Table, Tags, Waypoints, Zap, Binary, Globe2, QrCode, ShieldCheck, CodeXml, Settings2, RotateCw, FlaskConical, TextSearch, MapPin, Signpost, Blocks, Highlighter, BookOpenCheck, CloudCog, PlugZap, ShipWheel, Container, Dices, CloudSun, LockKeyhole, Cable, Receipt, Layers, IdCard } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Banner, PageHero, stop } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { PackageGroups } from "@/components/home/package-groups";
import { type Exchange, Terminal } from "@/components/home/terminal";

import { highlight } from "@/lib/markdown";

import workshopWall from "../../../public/images/workshop-wall.webp";

export const metadata: Metadata = {
  title: "Packages",
  description: "The BinX standard library, and packages from the community.",
};

// The standard library samples are written as bx`...`: `npm run check:code`
// compiles each one with the real compiler.
const bx = String.raw;

// What binx init and binx add print, copied from a real run.
const ADDING: Exchange[] = [
  { cmd: "binx init", out: ["created binx.json for `shop`"], plain: true },
  {
    cmd: "binx add github.com/binx-packages/redis@main",
    out: ["added github.com/binx-packages/redis@main:", "use it with `import redis`"],
    plain: true,
  },
];

const STD = [
  {
    name: "http",
    icon: Globe,
    text: "An HTTP/1.1 server. Every connection is its own process; malformed or oversized requests are refused.",
    use: bx`import http

fn route(req: http.Request) -> http.Response {
  http.text("Hello, {req.path}")
}

fn main() -> ! {
  http.serve(8080, route)
}`,
  },
  {
    name: "json",
    icon: Braces,
    text: "JSON encoding and decoding for your own types, with the code generated at compile time for each type.",
    use: bx`import json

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
    use: bx`import net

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
    use: bx`import time

fn main() {
  let start = time.now_ms()
  time.sleep(100)
  print("waited {time.now_ms() - start} ms")
}`,
  },
  {
    name: "crypto",
    icon: Lock,
    text: "Passwords with Argon2id, SHA-2 and HMAC, AES-GCM, Ed25519 and P-256 signatures, and random bytes from the system.",
    use: bx`import crypto

fn main() -> ! {
  let hash = crypto.password_hash("Montréal-2026")
  print(crypto.password_verify("Montréal-2026", hash, crypto.Argon2()))
  print(crypto.sha256("Quebec".to_bytes()).hex())
}`,
  },
  {
    name: "math",
    icon: Sigma,
    text: "Trigonometry, logarithms, powers and constants for Float numbers, straight from the system's math library.",
    use: bx`import math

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
    `binx init                             # creates binx.json
binx add github.com/acme/money        # newest version
binx add github.com/acme/money@1.2.0  # or a newer 1.x
binx add ../money                     # a folder beside yours
binx update                           # newest, same major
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
  f.close()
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

fn main() -> ! {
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
  const clusterCode = await highlight(`import cluster
import time

fn send_invoices() -> ! {
  print("sending invoices")
  time.sleep(60_000)
}

fn charge(order: Int) -> ! {
  print("order {order} charged")
}

fn main() -> ! {
  // The same program runs on the three servers.
  let team = cluster.join("shop", ["10.0.0.1:7400", "10.0.0.2:7400", "10.0.0.3:7400"])

  // On one server at a time. If it dies, another takes over.
  spawn team.lead("invoices", send_invoices)

  // One at a time, whichever server asks.
  team.lock("order-17", fn() => charge(17))

  // The same data on every server, kept on their disks.
  let stock: cluster.SharedMap[String, Int] = team.map("stock")
  stock.set("latte", 100)
  print(stock.get("latte") ?? 0)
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
  const textCode = await highlight(
    `import text

fn main() -> ! {
  print(text.matches("Montréal", "MONTREAL"))          // true
  print(text.fold_accents("Trois-Rivières, Lévis"))   // Trois-Rivieres, Levis
  let best = text.match_language("fr-CA,fr;q=0.9,en;q=0.5", ["en", "fr"])
  print(best.tag.text())                               // fr
}`,
    "binx",
  );
  const zipCode = await highlight(
    `import zip

fn main() -> ! {
  let archive = zip.open("feeds.zip")?
  for e in archive.entries {
    print("{e.name}  {e.size} bytes")          // route-117.csv  20010 bytes
  }
  let csv = archive.read_text("route-117.csv")?
  print(csv.split("\\n")[1])                     // 12,closed
  let done = archive.extract("feeds")?
  print("{done.files.len()} files")             // 5 files
  archive.close()?
}`,
    "binx",
  );
  const xmlCode = await highlight(
    `import xml

fn main() -> ! {
  let doc = xml.parse_file("cap-route117.xml")?
  print(doc.value("alert/info[language='en-CA']/headline") ?? "")
  // Route 117 closed between Labelle and Mont-Tremblant
  for area in doc.values("alert/info[1]/area/areaDesc") {
    print(area)                                  // Mont-Tremblant, Labelle
  }
}`,
    "binx",
  );
  const regexCode = await highlight(
    `import regex

fn main() -> ! {
  let postal = regex.compile('(?P<fsa>[A-Z]\\d[A-Z]) ?(?P<ldu>\\d[A-Z]\\d)')
  let text = "Montreal H2X 1Y4, Quebec G1R4P5"
  for m in postal.find_all(text, -1) {
    print(m.text)                                // H2X 1Y4, G1R4P5
  }
  print(postal.replace_all(text, "$fsa-$ldu"))
  // Montreal H2X-1Y4, Quebec G1R-4P5
}`,
    "binx",
  );
  const kafkaCode = await highlight(
    `import kafka

fn main() -> ! {
  let client = kafka.connect(kafka.brokers(["127.0.0.1:9092"]))?

  let parcel = kafka.record("deliveries", "montreal-1", "to Quebec")
  let done = client.produce(parcel)?
  print("written to {done.topic}/{done.partition} at {done.offset}")

  let dispatch = kafka.join_group(client, "dispatch", ["deliveries"])?
  for r in dispatch.poll()? {
    print("{r.key_text()}: {r.text()}")          // montreal-1: to Quebec
  }
  dispatch.close()
  client.close()
}`,
    "binx",
  );
  const s3Code = await highlight(
    `import s3

fn main() -> ! {
  let bills = s3.client()?.bucket("cafe-factures")

  bills.put("2026/117.txt", "Latte: 14.37 $".to_bytes())?
  let bill = bills.get("2026/117.txt")?
  print("{bill.info.size} bytes")

  // A link that works for 15 minutes.
  print(bills.presign_get("2026/117.txt", 900)?)
}`,
    "binx",
  );
  const webauthnCode = await highlight(
    `import webauthn

let site = webauthn.Site(id: "shop.example", name: "Montreal Shop",
  origins: ["https://shop.example"])

// Registering: two requests from the page.
let marie = webauthn.User(id: user_id, name: "marie@shop.example")
let begin = site.register(marie, [])
let passkey = site.finish_registration(session, answer)

// Signing in: two more.
let start = site.sign_in(her_passkeys)
let done = site.finish_sign_in(session, answer, her_passkeys)`,
    "binx",
  );
  const pdfCode = await highlight(
    `import pdf

type Line {
  item: String
  cents: Int
}

fn invoice(customer: String, lines: List[Line]) -> Bytes! {
  var doc = pdf.document()
  doc.heading(1, "Café Laurier")
  doc.paragraph("Invoice for {customer}")

  let right = pdf.Column("Amount", align: "right")
  doc.begin_table(pdf.Table([pdf.Column("Article"), right]))
  for l in lines {
    let price = l.cents.to_decimal() / 100
    doc.row([l.item, "{price.round(2)} $"])
  }
  doc.end_table()

  doc.footer(pdf.Band(center: '{page} / {pages}'))
  doc.finish()
}`,
    "binx",
  );

  const cassandraCode = await highlight(
    `import cassandra

type Cafe {
  city: String
  name: String
  seats: Int
}

// Added only when it isn't there yet; if it is, a Conflict.
fn open_cafe(db: cassandra.Db, new: Cafe) -> ! {
  db.exec("insert into cafes (city, name, seats)
    values ({new.city}, {new.name}, {new.seats}) if not exists")
}

fn main() -> ! {
  let db = cassandra.connect("cassandra://127.0.0.1/shop")
  open_cafe(db, Cafe("Laval", "Olive", 40)) catch Conflict {
    print("Olive is open already")
  }

  let city = "Laval"
  let cafes: List[Cafe] = db.query("select city, name, seats
    from cafes where city = {city}")
  for cafe in cafes {
    print("{cafe.name}: {cafe.seats} seats")
  }
  db.close()
}`,
    "binx",
  );

  const imageCode = await highlight(
    `import fs
import image

fn main() -> ! {
  let photo = image.decode(fs.read_bytes("photo.webp"))

  let small = photo.fit(800, 600)
  fs.write_bytes("small.jpg", image.encode_jpeg(small, 85))
}`,
    "binx",
  );
  const tzgeoCode = await highlight(
    `import time
import tzgeo

fn main() -> ! {
  // The port of Montreal.
  let name = tzgeo.zone(45.5019, -73.5674) ?? "UTC"

  let now = time.now().in_zone(time.zone(name))
  print("{name}: {now.format("HH:mm")}")
  // America/Toronto: 14:05
}`,
    "binx",
  );
  const templateCode = await highlight(
    `import template

fn main() -> ! {
  let t = template.compile('Bonjour {{ $name }}, à {{ $city | upper }}!')?

  print(template.render(t, {"name": "Léa", "city": "Laval"})?)
  // Bonjour Léa, à LAVAL!
}`,
    "binx",
  );
  const jsonCode = await highlight(
    `import jsonvalue

fn main() -> ! {
  let order = jsonvalue.parse('{"city": "Montréal", "lines": [{"cents": 525}]}')

  let cents = order.path("lines[0].cents") ?? jsonvalue.Null
  print(cents.as_int() ?? 0)                     // 525

  let moved = order.with("city", jsonvalue.string("Laval"))
  print(moved.encode())
  // {"city":"Laval","lines":[{"cents":525}]}
}`,
    "binx",
  );
  const yamlCode = await highlight(
    `import yaml

type Config {
  name: String
  port: Int = 8080
  cities: List[String] = []
}

fn main() -> ! {
  let text = "name: bixi  # the app\\nport: 80\\ncities: [Laval]\\n"

  let config: Config = yaml.decode(text)
  print("{config.name} on {config.port}")   // bixi on 80

  let file = yaml.open(text).set("port", 443)
  print(file.push("cities", "Gatineau").text())
  // name: bixi  # the app
  // port: 443
  // cities: [Laval, Gatineau]
}`,
    "binx",
  );
  const jwtCode = await highlight(
    `import crypto
import jwt

type Session {
  user: Int
  city: String = "Montreal"
}

fn main() -> ! {
  let key = jwt.hs256(crypto.random_bytes(32).hex())

  // At sign-in: good for an hour.
  let token = jwt.sign(Session(user: 42), key)

  // At each request:
  let session: Session = jwt.read(token, key)
  print("user {session.user}, {session.city}")
  // user 42, Montreal
}`,
    "binx",
  );
  const uuidCode = await highlight(
    `import uuid

fn main() -> ! {
  let id = uuid.v7()
  // 01a2b875-03fc-7810-bcbd-cb081d820026

  print("version {uuid.parse(id).version()}")
  // version 7

  print(uuid.v5(uuid.dns(), "binx-lang.org"))
  // 7e9184d4-a388-5cd6-8c46-066e1cdd38bb
}`,
    "binx",
  );
  const cliCode = await highlight(
    `import cli.{Command, Option}

#[Command(name: "orders list", about: "Lists the orders")]
type ListOrders {
  #[Option(short: "c", help: "Only from this city")]
  city: String = "Montreal"

  #[Option(short: "n", help: "How many", min: 1, max: 100)]
  limit: Int = 10

  fn handle(self) -> ! {
    cli.line("{self.limit} orders of {self.city}")
  }
}

fn main() {
  cli.app("shop").add(ListOrders.command()).run()
}

// shop orders list -c Laval
// 10 orders of Laval`,
    "binx",
  );
  const semverCode = await highlight(
    `import semver

fn main() -> ! {
  print(semver.newer("1.10.0", "1.9.0"))  // true

  let tags = ["v1.4.0", "v1.9.2", "v2.0.0"]
  print(semver.best(tags, "^1.4") ?? "none")
  // v1.9.2

  let rule = semver.range("^1.4 || ^3.0")
  print(rule.problem(semver.parse("2.0.0")) ?? "fits")
  // 2.0.0 is too new: the rule stops before 2.0.0,
  // and 2.0.0 is older than 3.0.0
}`,
    "binx",
  );
  const oauthCode = await highlight(
    `import env
import http
import oauth

fn greet(_r: http.Request, user: oauth.User) -> http.Response! {
  print("{user.key()} {user.name} {user.email}")
  http.redirect(user.next)
}

fn main() -> ! {
  // GOOGLE_ID, GOOGLE_SECRET and GOOGLE_BACK
  let google = oauth.google(env.settings(oauth.App, "GOOGLE_"))
  http
    .routes()
    .get("/auth/google", google.redirect)
    .get("/auth/google/callback", google.callback(greet))
    .serve(8080)
}`,
    "binx",
  );
  const cacheCode = await highlight(
    `import cache

fn load(coffee: String) -> Int! {
  print("looking up {coffee}")
  525
}

fn main() -> ! {
  let prices: cache.Cache[String, Int] = cache.new(10_000)

  // Kept for a minute. 100 processes ask: one looks it up.
  let p = prices.remember("latte", 60_000, fn() => load("latte"))
  print("{p} cents")
}`,
    "binx",
  );
  const mimeCode = await highlight(
    `import mime

fn main() -> ! {
  let photos = mime.only([mime.Jpg, mime.Png]).max(5_000_000)

  // A script with the name of a photo
  let script = "<?php echo 1;".to_bytes()

  match photos.check("photo.jpg", script) {
    ok(kind) -> print("a real {kind.name()}")
    err(e) -> print(e.message)
    // it must be jpg or png, and it's a PHP script
  }
}`,
    "binx",
  );
  const msgpackCode = await highlight(
    `import msgpack

type Line {
  item: String
  qty: Int = 1
}

type Order {
  city: String
  lines: List[Line]
}

fn main() -> ! {
  let order = Order("Montréal", [Line("bagel", 6), Line("café")])
  let data = msgpack.pack(order)          // 57 bytes

  let back: Order = msgpack.unpack(data)  // your type again
  print(back.lines[0].item)               // bagel
}`,
    "binx",
  );
  const parseCode = await highlight(
    `import parse

type Price {
  amount: Decimal
  unit: String
}

fn main() -> ! {
  let prices = parse.grammar("""
    prices = price+ by ","
    price  = amount:number unit:("$" | "CAD")
    skip   = blanks
    """)

  let all: List[Price] = prices.fill("12.50 $, 3 CAD")
  print(all[0].amount)    // 12.50
}`,
    "binx",
  );
  const terminalCode = await highlight(
    `import terminal

fn main() -> ! {
  let city = terminal.choose("City?", ["Montreal", "Laval"])
  let name = terminal.ask_or("Your name?", "Camille")

  terminal.table(["City", "Orders"], [[city, "2"]]).print()
  terminal.success("Thank you, {name}")
}`,
    "binx",
  );
  const hashCode = await highlight(
    `import hash

fn main() {
  let page = "Café de Laval"
  print(hash.fingerprint(page))       // 2b11ad9b19507e4e
  print(hash.crc32(page.to_bytes()))  // as PHP's crc32()

  // Which server has this key?
  let servers = ["montreal", "quebec"]
  print(hash.pick("user:42", servers) ?? "none")
}`,
    "binx",
  );
  const inflectCode = await highlight(
    `import inflect

fn main() {
  print(inflect.plural("category"))     // categories
  print(inflect.count("latte", 3))      // 3 lattes
  print(inflect.table("OrderLine"))     // order_lines
  print(inflect.type_name("people"))    // Person
  print(inflect.slug("Café de Laval"))  // cafe-de-laval

  let br = inflect.language("pt-BR")
  print(br.plural("pão"))               // pães
}`,
    "binx",
  );
  const encodingCode = await highlight(
    `import encoding

fn main() -> ! {
  let key = "Montreal".to_bytes()
  print(encoding.encode(key, "base58"))   // DxDiQxQTaRy
  print(encoding.encode(key, "base32"))   // JVXW45DSMVQWY===
  print(encoding.bech32("cafe", key))  // cafe1f4hkuarjv4skcxhnaey

  // encoding: "0" at 0 isn't one of base58
  let _ = encoding.decode("0OIl", "base58")
}`,
    "binx",
  );
  const bignumCode = await highlight(
    `import bignum

fn main() -> ! {
  let n = bignum.parse("123456789012345678901234567890")
  print(n.add(1).text())     // 123456789012345678901234567891
  print(n.divide(7).text())  // 17636684144620811271604938270

  let third = bignum.fraction(1, 3)
  print(third.add(third).add(third).text())  // 1

  print(bignum.of(2).power(100).text())
  // 1267650600228229401496703205376
}`,
    "binx",
  );
  const limitCode = await highlight(
    `import http
import limit

fn login(req: http.Request, all: limit.Limiter) -> http.Response! {
  let who = req.form("email").required()
  if not all.allow(who) {
    return Forbidden("too many tries: wait a little")
  }
  http.text("welcome")
}

fn main() -> ! {
  let mail = limit.per_second(10).single()
  mail.wait()                    // sleeps until its turn

  let logins = limit.per_minute(5)
  let a = logins.ask("ana@example.com")
  print("{a.allowed} {a.left}")  // true 4
}`,
    "binx",
  );
  const throttleCode = await highlight(
    `import http
import limit
import throttle

fn menu(_req: http.Request) -> http.Response! {
  http.json(["latte", "bagel"])
}

fn main() -> ! {
  // Each address: 60 requests a minute.
  let slow = throttle.by_ip(limit.per_minute(60))

  http.routes()
    .get('/menu', menu)
    .around(slow.protect)
    .serve(8080)
}
// one too many: 429, and when to come back`,
    "binx",
  );
  const csvCode = await highlight(
    `import csv.{Row}

#[Row]
type Order {
  city: String = ""
  total: Decimal = 0.0
}

fn main() -> ! {
  let orders = Order.from_csv("city,total\\n\\"Laval, QC\\",7.25\\n")
  print(orders[0].total)           // 7.25
  print(Order.to_csv(orders))      // the same text again

  let bad = Order.from_csv("city,total\\n-,seven\\n") catch e {
    print(e.message)  // line 2, column "total": ...
    []
  }
  print(bad.len())                 // 0
}`,
    "binx",
  );
  const cronCode = await highlight(
    `import cron
import time

fn clean(run: cron.Run) -> ! {
  print("cleaning, for {run.at.iso()}")
}

fn main() -> ! {
  let rule = cron.rule("30 2 * * 1-5")
  print(rule.describe())  // At 02:30, from Monday to Friday

  let montreal = time.zone("America/Montreal")
  for t in rule.upcoming(montreal.now_in(), 3) {
    print(t.iso())        // 2026-12-29T02:30:00-05:00
  }

  let s = cron.start([cron.job("clean", "@daily", clean)])
  s.run_until_stopped(100)
}`,
    "binx",
  );
  const otpCode = await highlight(
    `import otp

fn main() -> ! {
  // Somebody turns codes on: the link goes in a QR code.
  let secret = otp.new_secret()
  let link = otp.link("Olympico", "ana@example.com", secret)
  print(link.to_text())    // otpauth://totp/Olympico:...

  // Somebody signs in.
  let codes = otp.totp(secret)
  match codes.check(codes.now(), 0) {
    some(step) -> print("welcome; store {step}")
    none -> print("wrong, too old, or used before")
  }
}`,
    "binx",
  );
  const ipCode = await highlight(
    `import ip

fn main() -> ! {
  let office = ip.set(["203.0.113.0/24", "2001:db8::/32"])
  print(office.contains(ip.address("203.0.113.7")))  // true

  // May the server fetch what a visitor typed?
  for host in ["1.1.1.1", "169.254.169.254", "0x7f.1"] {
    match ip.host(host)? {
      some(a) -> print("{host}: {a.is_public()}, {a.kind()}")
      none -> print("a name: ask the DNS first")
    }
  }
  // 1.1.1.1: true, public
  // 169.254.169.254: false, link-local
  // 0x7f.1: false, loopback
}`,
    "binx",
  );
  const qrCode = await highlight(
    `import fs
import qr

fn main() -> ! {
  let code = qr.make("https://example.com/montreal")
  print(code.terminal())

  // For a page: one SVG, safe to put in it as it is.
  let svg = code.svg_with(qr.Svg(dark: "#1a5fb4", width: 240))
  print(svg.slice(0, 4))  // <svg

  // For a poster: a third of it may be damaged.
  let poster = qr.make_with("MTL-2027", qr.Settings(level: "H"))
  fs.write_bytes("poster.png", poster.png())
  print("{poster.side} modules on a side")  // 21
}`,
    "binx",
  );
  const corsCode = await highlight(
    `import cors
import http

fn menu(_req: http.Request) -> http.Response! {
  http.json(["poutine", "tourtière"])
}

fn main() -> ! {
  let app = http.routes().get("/menu", menu)

  // Pages of this site may call the API, with their cookies.
  let x = cors.allow_with(cors.Settings(
    origins: ["https://app.example.com"],
    methods: ["GET", "POST", "DELETE"],
    credentials: true
  ))
  http.serve(8080, x.over(app.answer))
}

// "https://*.github.io" is refused when the program starts:
// anybody can get a name there.`,
    "binx",
  );
  const iniCode = await highlight(
    `import ini

type Server {
  host: String = "127.0.0.1"
  port: Int
}

type Settings {
  city: String
  server: Server
}

fn main() -> ! {
  let text = "city = Laval\\n[server]\\nport = 8080 ; the proxy\\n"
  let s: Settings = ini.read(text)
  print(s.server.port)  // 8080

  // Change one value: the comment stays.
  let new = ini.open(text).section("server").set("port", 9000)
  print(new.section("server").key("port").source())
  // port = 9000 ; the proxy
}`,
    "binx",
  );
  const retryCode = await highlight(
    `import retry

fn ask_price(n: Int) -> Int! {
  if n < 3 {
    return Unavailable("the price service is down")
  }
  525
}

fn main() -> ! {
  // Pauses of 200 ms, 400, 800..., for a minute at most.
  let policy = retry.exponential(200).tries(5).within(60_000)
  print(policy.run_with(fn(n) => ask_price(n)))  // 525

  // A wrong password stays wrong: it isn't tried again.
  let _ = policy.run(fn() -> Int! {
    Unauthorized("wrong password")
  }) catch e {
    print(e.message)  // wrong password
    0
  }
}`,
    "binx",
  );
  const httpmockCode = await highlight(
    `import http
import httpmock

// In your program: asks a service for a price.
fn price(item: String) -> Int! {
  let url = "https://api.example.com/prices/{item}"
  let answer = http.get(url).or_fail()
  answer.body.to_int() ?? 0
}

fn test_the_price_of_a_latte() -> ! {
  let latte = httpmock.get("api.example.com/prices/latte")
  let api = httpmock.fake([
    latte.answer(http.text("525")).times(1),
  ])

  assert_eq(price("latte"), 525)

  // Fails if a request came that no rule takes.
  api.stop()
}`,
    "binx",
  );
  const tarCode = await highlight(
    `import tar

fn main() -> ! {
  // An archive in memory, for an upload or a download.
  var w = tar.writer()
  w.add_text("menu.csv", "latte,525\\ncroissant,725\\n")
  w.folder("photos")
  let data = w.finish()

  // And read back: any tar, .tar.gz too, with limits.
  for e in tar.open(data).entries {
    print("{e.name} {e.size}")
  }
}`,
    "binx",
  );
  const tarballCode = await highlight(
    `import tarball

fn main() -> ! {
  // A folder into an archive, without what .gitignore names.
  let made = tarball.pack("site", "site.tar.gz")
  print("{made.files} files")

  // Somebody's archive into a folder, and never beside it:
  // ../ and links that lead out are refused.
  let out = tarball.extracting("upload.tar.gz", "public")
    .strip(1)
    .run()
  print("{out.files} files went in")
}`,
    "binx",
  );
  const jsonpatchCode = await highlight(
    `import jsonpatch
import jsonvalue

fn main() -> ! {
  let order = jsonvalue.parse('{"city": "Montreal", "qty": 6}')

  // What a phone sends: only what changed.
  let patch = jsonpatch.parse('[
    {"op": "test", "path": "/city", "value": "Montreal"},
    {"op": "replace", "path": "/qty", "value": 12}
  ]')
  let after = patch.apply(order)
  print(after.encode())  // {"city":"Montreal","qty":12}

  // And the other way: what changed between the two?
  print(jsonpatch.make(order, after).encode())
}`,
    "binx",
  );
  const jmespathCode = await highlight(
    `import jmespath
import jsonvalue

fn main() -> ! {
  let shop = jsonvalue.parse('{"orders": [
    {"city": "Laval", "total": 41.75},
    {"city": "Montreal", "total": 14.37},
    {"city": "Laval", "total": 8.50}
  ]}')

  // Filter, pick and add up, in one line of text.
  let laval = "sum(orders[?city == 'Laval'].total)"
  let sum = jmespath.search(laval, shop)
  print(sum.encode())  // 50.25

  // The largest order, as a new object.
  let best = 'max_by(orders, &total).{to: city, paid: total}'
  let top = jmespath.search(best, shop)
  print(top.encode())  // {"to":"Laval","paid":41.75}
}`,
    "binx",
  );
  const searchCode = await highlight(
    `import search

fn main() -> ! {
  let says = "Poutine & café à Laval"
  print(search.highlight(says, ["laval", "café"]))
  // Poutine &amp; <mark>café</mark> à <mark>Laval</mark>

  let names = {"Mtl": "Montréal", "Qc": "Québec"}
  print(search.replace("Mtl, Qc", names))  // Montréal, Québec

  // Thousands of words, built once, found in one pass.
  let how = search.Options(ignore_case: true, whole_words: true)
  let filter = search.words_with(["casino", "loterie"], how)
  print(filter.mask("Un CASINO à Laval", "*"))
  // Un ****** à Laval
}`,
    "binx",
  );
  const brotliCode = await highlight(
    `import brotli

fn main() -> ! {
  let page = "<li>Poutine, 12.50 $</li>\\n".repeat(500).to_bytes()
  let small = brotli.compress(page)
  print("{page.len()} bytes, {small.len()} sent")  // 13000 bytes, 41 sent

  // Data from a stranger never grows past the limit you give.
  let back = brotli.decompress_up_to(small, 5 * brotli.MB)?
  assert_eq(back, page)

  // Does this browser take brotli?
  print(brotli.accepted("gzip, deflate, br"))  // true
}`,
    "binx",
  );
  const gcpCode = await highlight(
    `import gcp

type Menu {
  name: String
  size: String = "0"
}

type Menus {
  items: List[Menu] = []
}

fn main() -> ! {
  let session = gcp.session()  // finds the credentials, as Google's own tools do
  let storage = session.service(gcp.Storage)

  let sent: Menu = storage
    .upload('/upload/storage/v1/b/menus-montreal/o')
    .query("name", "hiver/brunch.txt")
    .data("Crêpes 12.50 $".to_bytes())
    .read()
  print("sent {sent.name}")

  let menus: Menus = storage.get('/storage/v1/b/menus-montreal/o')
  for m in menus.items {
    print("{m.name}: {m.size} bytes")
  }
}`,
    "binx",
  );
  const mongodbCode = await highlight(
    `import mongodb.{Document, Id}

#[Document(collection: "cafes")]
type Cafe {
  #[Id]
  id: String = ""
  name: String = ""
  seats: Int = 0
  tags: List[String] = []
}

fn main() -> ! {
  let shop = mongodb.connect("mongodb://localhost:27017").database("shop")
  let cafes = Cafe.on(shop)

  let _ = cafes.insert(Cafe(name: "Café Olimpico", seats: 40))

  // What a visitor types is always a value, never a command.
  let big = mongodb.all().at_least("seats", 30)
  for cafe in cafes.find(big).sort("name").limit(10).all() {
    print("{cafe.name}: {cafe.seats} seats")
  }

  let more = mongodb.change().add("seats", 5).push("tags", "patio")
  let _ = cafes.update(mongodb.equals("name", "Café Olimpico"), more)
}`,
    "binx",
  );
  const kubernetesCode = await highlight(
    `import kubernetes

fn main() -> ! {
  let cluster = kubernetes.connect()  // as kubectl finds it, or the pod it runs in

  for pod in cluster.pods().labels({"app": "orders"}).list() {
    print("{pod.metadata.name} on {pod.spec.nodeName ?? "no node yet"}")
  }

  // Three copies, and wait until they are ready.
  let _ = cluster.deployments().scale_to("orders", 3)
  let _ = cluster.deployments().wait_for("orders", 60_000, kubernetes.deployment_is_ready)

  // Every change from now on, also after the connection was lost.
  let changes = cluster.deployments().watch()
  for change in changes.changes {
    match change {
      Applied(d) -> print("{d.metadata.name}: {d.status.readyReplicas ?? 0} ready")
      _ -> {}
    }
  }
}`,
    "binx",
  );
  const dockerCode = await highlight(
    `import docker.{Port, Run, Running}

fn main() -> ! {
  let engine = docker.connect()

  // One program in a container, what it wrote, and nothing left behind.
  print(engine.run(Run("alpine:3.22", ["date"]))?.output())

  // A server for as long as it's needed. Only this computer reaches its port.
  let menu = Run("nginx:1.29-alpine", ports: [Port(80)], memory: 64 * docker.MB)
  engine.using(menu, fn(c: Running) -> ! {
    c.wait_http(80, "/", 10_000)
    print("the menu is at {c.port(80)?.text()}")
  })
}`,
    "binx",
  );
  const sshCode = await highlight(
    `import ssh

fn main() -> ! {
  // Your keys, and the server's own checked against known_hosts.
  let web = ssh.connect("deploy@web1.example.ca")

  let space = web.run("df -h /srv")
  print(space.output())

  // Each file appears there only when all of it has arrived.
  let sent = web.files().upload_folder("menus", "/srv/cafe/menus")
  print("{sent.files} files, {sent.bytes} bytes")

  // A database that only that server can reach, here on port 5433.
  let tunnel = web.tunnel("5433", "db.example.ca:5432")
  tunnel.close()
  web.close()
}`,
    "binx",
  );
  const blake3Code = await highlight(
    `import blake3

fn main() -> ! {
  // A file of any size, on several cores.
  print(blake3.hash_file("menu.pdf")?.hex())

  // A list to send with the files, and its check on the other side.
  let folder = blake3.Folder("invoices")
  let list = folder.list(["2026-12.pdf", "2027-01.pdf"])
  for file in folder.check(list) {
    print(file.text())  // 2026-12.pdf: OK
  }
}`,
    "binx",
  );
  const thriftFile = await highlight(
    `// shop.thrift
struct Order {
  1: i64 id
  2: string city
  3: list<string> items
}

exception NoOrder { 1: string message } (binx.kind = "NotFound")

service Shop {
  Order get_order(1: i64 id) throws (1: NoOrder missing)
}`,
    "proto",
  );
  const thriftCode = await highlight(
    `// shop.bx, after: binx run tools/generate.bx shop.thrift
import shop_thrift.{Order, ShopServer}
import thrift

fn get_order(_c: thrift.Call, id: Int) -> Order! {
  if id != 12 {
    return shop_thrift.NoOrder("there is no order {id}").failure()
  }
  Order(id: 12, city: "Montreal", items: ["latte"])
}

fn main() -> ! {
  let shop = shop_thrift.shop_service(ShopServer(get_order: get_order))
  let running = thrift.server().service(shop).start(9090)

  let client = shop_thrift.shop_client(thrift.connect("127.0.0.1:9090")?)
  print(client.get_order(12)?.city)  // Montreal
  running.stop()
}`,
    "binx",
  );
  const sqlserverCode = await highlight(
    `import sqlserver

type Order {
  id: Int
  city: String
  total: Decimal
}

fn main() -> ! {
  // Encrypted, and the server's certificate checked, by itself.
  let db = sqlserver.pool("sqlserver://app@db/?database=shop", 10)

  let city = "Laval"
  let orders: List[Order] = db.query("select id, city, total
    from orders where city = {city}")
  for o in orders {
    print("{o.id}: {o.total} $")
  }

  // Both, or none.
  let product = 7
  db.transaction(fn(tx) -> ! {
    tx.exec("update stock set left_over = left_over - 1
      where product = {product}")
    tx.exec("insert into sales (product) values ({product})")
  })
  db.close()
}`,
    "binx",
  );
  const ldapCode = await highlight(
    `import http
import ldap

type Login {
  user: String
  #[Sensitive]
  password: String
}

fn login(people: ldap.Place, req: http.Request) -> http.Response! {
  let given: Login = req.validated()

  // What somebody types is only ever a value, never a filter.
  let who = people.sign_in("(uid={given.user})", given.password)?
  http.text("Hello, {who.entry.text("cn") ?? given.user}")
}

fn main() -> ! {
  // StartTLS, always: a password never goes out in the open.
  let cafe = ldap.connect("ldap://cafe.example/dc=cafe,dc=example")
  let people = cafe.at("ou=people,dc=cafe,dc=example").only(["cn"])

  http.routes()
    .post('/login', fn(req) => login(people, req))
    .serve(8080)
}`,
    "binx",
  );
  const vaultCode = await highlight(
    `import vault

type Login {
  user: String
  #[Sensitive]
  password: String
}

fn main() -> ! {
  let client = vault.connect()  // VAULT_ADDR, VAULT_TOKEN

  // A secret as a type of yours. Printing it shows [hidden].
  let shop: Login = client.kv("secret").read("shop/db")
  print("signing in as {shop.user}")

  // A database password of its own, replaced before it ends.
  let menu = client.database("database").keep("menu")
  print("the menu reads as {menu.credentials()?.username}")
}`,
    "binx",
  );
  const azureCode = await highlight(
    `import azure

fn main() -> ! {
  let session = azure.session()

  // A file of any size goes up in pieces.
  let menus = session.storage("montrealshop")?.blobs().container("menus")
  menus.blob("menu.pdf")?.upload().content_type("application/pdf").send_file("menu.pdf")

  // A link that opens this file only, for an hour.
  let grant = azure.grant([azure.CanRead], 3_600)
  print(menus.blob("menu.pdf")?.signed_address(grant))

  let password = session.vault("montreal-shop")?.get("database")?.value.reveal()
  connect(password)
}

fn connect(_password: String) {}`,
    "binx",
  );
  const proptestCode = await highlight(
    `import proptest

// Shares a bill between friends, in cents.
fn share(bill: Int, friends: Int) -> List[Int] {
  List.filled(friends, bill / friends)
}

fn test_shares() {
  proptest.always("the shares make the whole bill", fn(any) {
    let bill = any.named("bill").int_between(0, 100_000)
    let friends = any.named("friends").int_between(1, 20)

    var sum = 0
    for cents in share(bill, friends) {
      sum += cents
    }
    sum == bill
  })
}

// "the shares make the whole bill" isn't true for this input:
//
//     bill     1
//     friends  2`,
    "binx",
  );
  const quicCode = await highlight(
    `import http
import quic

fn menu(_req: http.Request) -> http.Response {
  http.json(["poutine", "bagel", "smoked meat"])
}

fn main() -> ! {
  let app = http.routes().get('/menu', menu)

  // HTTPS and HTTP/3, on the same port, with the same routes.
  quic.serve(443, "cert.pem", "key.pem", app.answer)
}`,
    "binx",
  );
  const openapiCode = await highlight(
    `import http
import openapi.{Property, Schema}

#[Schema]
type NewOrder {
  #[Property(min_length: 1, example: "Camille")]
  name: String
  shop: String = "Plateau"
}

fn store(req: http.Request) -> http.Response! {
  let order: NewOrder = req.validated()
  http.json(order).status(201)
}

fn main() -> ! {
  let api = openapi.api(openapi.document("Bakery orders", "1.0.0"))
    .post("/orders", store, openapi.does("Take an order")
      .takes(NewOrder.schema())
      .gives(201, NewOrder.schema()))
    .guarded(openapi.GuardOptions())?  // a wrong request stops here
    .with_page("/docs")                // the page for people
  api.routes.serve(8080)
}`,
    "binx",
  );
  const matrixCode = await highlight(
    `import matrix

fn main() -> ! {
  // Three receipts, only their totals. What does each thing cost?
  let bought = matrix.rows([
    [2, 1, 0],  // 2 lattes, 1 croissant
    [1, 0, 3],  // 1 latte, 3 bagels
    [0, 2, 2],
  ])
  let prices = bought.solve_list([14.25, 12.75, 12.5])?
  dump(prices)  // [5.25, 3.75, 2.5]

  // A big product takes several cores by itself.
  let a = matrix.random(1000, 1000, 7)
  print(a.multiply(a).row_count())  // 1000
}`,
    "binx",
  );
  const hclCode = await highlight(
    `import fs
import hcl

type Cafe {
  name: String
  seats: Int = 20
  street: String
}

type Settings {
  city: String
  cafe: List[Cafe]
}

fn main() -> ! {
  // cafe "plateau" { seats = 24 ... }
  let text = fs.read("cafes.hcl")
  let settings: Settings = hcl.decode(text)
  print(settings.cafe[0].seats)  // 24

  // Changed, with its comments and its layout.
  let doc = hcl.open(text).set("cafe.plateau.seats", 30)
  fs.write("cafes.hcl", doc.text())
}`,
    "binx",
  );
  const watchCode = await highlight(
    `import watch

fn main() -> ! {
  let changes = watch.tree("orders").only(["*.json"]).start()
  spawn follow("app.log")

  for batch in changes.batches {
    for change in batch.changes {
      print(change.text())
      // made: orders/montreal.json
    }
  }
}

// The lines of a log as it grows, also after it's rotated.
fn follow(path: String) -> ! {
  for line in watch.tail(path).start().lines {
    print(line?.text)
  }
}`,
    "binx",
  );
  const dnsCode = await highlight(
    `import dns

fn main() -> ! {
  let names = dns.system_resolver()
  for address in names.addresses("www.example.com") {
    print(address)
  }

  // A name server of your own, from the text of a zone.
  let zone = dns.read_zone("""
    $ORIGIN cafe-montreal.example.
    @    3600 IN SOA ns1 hostmaster 1 7200 3600 1209600 300
    www  3600 IN A   192.0.2.80
    """)?
  dns.serve(dns.Server(port: 5300), dns.authority([zone]).answer).wait()
}`,
    "binx",
  );
  const geoCode = await highlight(
    `import geo.{Point}

fn main() -> ! {
  let montreal = Point(45.5017, -73.5673)
  let quebec = Point(46.8139, -71.2080)
  print(montreal.distance(quebec) / 1000)  // 233.4 (km)

  // Is this address in the delivery area?
  let downtown = geo.polygon([
    Point(45.49, -73.59), Point(45.49, -73.55),
    Point(45.52, -73.55), Point(45.52, -73.59),
  ])
  print(downtown.contains(montreal))       // true

  // For the page with the map.
  print(downtown.feature("downtown").to_geojson())
}`,
    "binx",
  );
  const graphCode = await highlight(
    `import graph.{Graph}

fn main() -> ! {
  var roads: Graph[String] = graph.undirected()
  roads.add_edge("Montreal", "Laval", 28)
  roads.add_edge("Montreal", "Longueuil", 11)
  roads.add_edge("Laval", "Quebec", 262)
  roads.add_edge("Longueuil", "Quebec", 245)

  let way = roads.shortest("Montreal", "Quebec")
  print(way.nodes.join(", "))  // Montreal, Longueuil, Quebec

  // Jobs that wait for others: in which order?
  var jobs: Graph[String] = graph.directed()
  jobs.link("build", "test")
  jobs.link("test", "deploy")
  print(jobs.order().join(", "))  // build, test, deploy
}`,
    "binx",
  );
  const htmlCode = await highlight(
    `import html

fn main() -> ! {
  // A visitor's text, without what could run in a page.
  let review = "<b>Très bon</b><img src=x onerror=steal()>"
  print(html.clean(review))  // <b>Très bon</b><img src="x">

  // Search a page with CSS, as in the browser.
  let page = html.parse("<ul><li>Latte <b>5.25</b><li>Croissant")
  for item in page.find_all("li") {
    print(item.text())       // Latte 5.25, then Croissant
  }
  print(page.find_all("li:has(b)").len())  // 1
}`,
    "binx",
  );
  const globCode = await highlight(
    `import glob

fn main() -> ! {
  print(glob.matches("src/**/*.bx", "src/a/b.bx"))  // true

  let images = glob.patterns(['*.png', '*.{jpg,jpeg}'])
  print(images.matches("bagel.jpg"))      // true

  // The rules of a .gitignore, as git reads them.
  let rules = glob.rules("*.log\\n!keep.log\\n/build/")
  print(rules.ignores("storage/app.log"))  // true
  print(rules.ignores("keep.log"))         // false
}`,
    "binx",
  );
  const filesCode = await highlight(
    `import files

fn main() -> ! {
  for file in files.find("src").name("*.bx").all() {
    print(file.path)
  }

  let photos = files.glob('public/*.{jpg,png}')
  files.copy("public", "backup/public")
  files.write("config.json", "[]")        // whole, or not at all
  print("photos: {photos.len()}")
}`,
    "binx",
  );
  const idnaCode = await highlight(
    `import idna

fn main() -> ! {
  print(idna.to_ascii("Café.qc.ca"))         // xn--caf-dma.qc.ca
  print(idna.registrable("www.cafe.qc.ca"))  // cafe.qc.ca

  // The first letter is Cyrillic: in most fonts, the same.
  print(idna.looks_like("рaypal.com", "paypal.com"))  // true
  print(idna.display("рaypal.com"))          // xn--aypal-uye.com
}`,
    "binx",
  );
  const collectionsCode = await highlight(
    `import collections.{SortedMap, BitSet}

fn main() {
  var prices: SortedMap[String, Int] = SortedMap()
  prices.put("mocha", 600)
  prices.put("latte", 525)
  prices.put("croissant", 350)

  print(prices.keys().join(", "))            // croissant, latte, mocha
  print(prices.from("d").keys().join(", "))  // latte, mocha

  var closed = BitSet()
  closed.add(25)
  print(closed.has(25))                      // true
}`,
    "binx",
  );
  const humanizeCode = await highlight(
    `import humanize
import time

fn show(placed: time.Time) {
  print(humanize.ago(placed))              // 3 hours ago
  print(humanize.bytes(1_500_000))         // 1.5 MB
  print(humanize.words(1_200_000))         // 1.2 million

  let quebec = humanize.language("fr-CA")
  print(quebec.ago(placed))                // il y a 3 heures
  print(quebec.money(1234.50, "CAD"))      // 1 234,50 $
  print(quebec.list(["Laval", "Québec"]))  // Laval et Québec
}`,
    "binx",
  );
  const logCode = await highlight(
    `import log

fn main() {
  log.setup(
    log.to_screen().time("HH:mm:ss")
      .and(log.to_file("app.log").json().daily(14))
  )

  log.with("order", 1437).info("order placed")
  // 14:30:05 INFO     order placed  order=1437

  log.with("password", "abc").warn("login failed")
  // 14:30:05 WARN     login failed  password=[hidden]
}`,
    "binx",
  );
  const markdownCode = await highlight(
    `import markdown

fn main() {
  let text = "Try **this** [latte](/menu) <script>x()</script>"

  print(markdown.html(text))
  // <p>Try <strong>this</strong> <a href="/menu">latte</a>
  // &lt;script&gt;x()&lt;/script&gt;</p>

  print(markdown.excerpt(text, 10))
  // Try this...
}`,
    "binx",
  );
  const tomlCode = await highlight(
    `import fs
import toml

type Settings {
  city: String = "Montreal"
  port: Int = 8080
}

fn main() -> ! {
  let text = fs.read("shop.toml")

  let settings: Settings = toml.read(text)
  print("{settings.city}, port {settings.port}")
  // Laval, port 80

  print(toml.open(text).set("port", 443).text())
  // # The Mile End shop
  // city = "Laval"
  // port = 443 # http
}`,
    "binx",
  );
  const diffCode = await highlight(
    `import diff

fn main() -> ! {
  let old = "latte 4.75\\ncroissant 3.50\\n"
  let new = "latte 5.25\\ncroissant 3.50\\n"

  print(diff.lines(old, new).unified())
  // --- old
  // +++ new
  // @@ -1,2 +1,2 @@
  // -latte 4.75
  // +latte 5.25
  //  croissant 3.50

  print(diff.words("a red car", "a blue car").inline())
  // a [-red-]{+blue+} car

  print(diff.closest("Montreal", ["Laval", "Montréal"]) ?? "")
  // Montréal
}`,
    "binx",
  );
  const zstdCode = await highlight(
    `import fs
import zstd

fn main() -> ! {
  let data = fs.read_bytes("deliveries-montreal.csv")
  let packed = zstd.compress_level(data, 9)
  print("{data.len()} bytes, {packed.len()} packed")   // 380186 bytes, 115655 packed
  let back = zstd.decompress(packed)
  print("same: {back == data}")
}`,
    "binx",
  );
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
  return (
    <main id="main" className="home">
      <HomeMotion />

      <PageHero
        eyebrow="Packages"
        title="Take only what you need."
        lede="The standard library covers most programs. Anything more specialized is a package you add, and only what you use ends up in your program."
      >
        <div className="home-wrap">
          <figure className="home-photo-zoom home-in" style={{ "--d": "300ms" } as React.CSSProperties}>
            <div className="home-photo-frame">
              <Image
                src={workshopWall}
                alt="Hand tools on a workshop wall, each in its own place."
                sizes="(min-width: 1152px) 72rem, 100vw"
                placeholder="blur"
                priority
              />
            </div>
            <figcaption>A tool for each job, each in its place: take the one you need, and leave the rest on the wall.</figcaption>
          </figure>
        </div>
      </PageHero>

      {/* ===================================================== standard library */}
      <section className="home-section" aria-labelledby="standard-library">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="standard-library" className="home-title">
              {stop("Already in the box.")}
            </h2>
            <p className="home-sub">
              The standard library ships with BinX. Nothing to install: just <code>import</code> it.
            </p>
          </header>
          <div className="home-cards">
            {STD.map((m, i) => (
              <article key={m.name} className="home-card" data-reveal="">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <m.icon className="text-brand size-5" />
                  <h3 className="me-auto font-mono">{m.name}</h3>
                  <span className="home-tag">built in</span>
                </div>
                <p>{m.text}</p>
                <div className="home-card-code mt-auto" dangerouslySetInnerHTML={{ __html: samples[i] }} />
              </article>
            ))}
          </div>
          <p className="mt-10 text-center">
            <Link href="/docs/stdlib" className="home-link">
              The full standard library reference
            </Link>
          </p>
        </div>
      </section>

      {/* ===================================================== official packages */}
      <section className="home-section home-band" aria-labelledby="official-packages">
        <div className="home-wrap">
          <header className="home-head" data-reveal="">
            <h2 id="official-packages" className="home-title">
              {stop("Official packages.")}
            </h2>
            <p className="home-sub">
              Maintained with BinX and tested to 100% coverage. Add one with <code>binx add</code>, then <code>import</code> it.
            </p>
          </header>
          <PackageGroups
            groups={[
              {
                id: "web",
                title: "Web and mail",
                text: "What a website or an API needs around its routes.",
                cards: [
                  {
                    names: ["grpc", "protobuf"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Network className="text-brand size-5" />
                  <h4 className="me-auto">grpc and protobuf</h4>
                  <span className="home-tag">binx add github.com/binx-packages/grpc</span>
                </div>
                <p className="home-body mt-3">
                  gRPC and Protocol Buffers, written in BinX, HTTP/2 included. <code className="font-mono">binx protoc</code>, built into the compiler, turns
                  your <code className="font-mono">.proto</code> files into typed messages, clients and servers, byte for byte as Google&apos;s protoc.
                </p>
                <p className="home-body mt-3">
                  Unary and streaming calls, TLS and mutual TLS, deadlines, metadata, compression, interceptors, retries, load balancing, keepalive, graceful
                  stop, and the health and reflection services grpcurl and Postman use. gRPC&apos;s official interop tests pass both ways against Google&apos;s
                  Go implementation, and every line is covered.
                </p>
                <p className="home-body mt-3">
                  The same service also speaks Connect and gRPC-Web, with JSON or binary messages, so a browser calls it directly. It passes all 13,355 of
                  Connect&apos;s own conformance tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/grpc" className="home-link inline-flex items-center gap-1">
                    The grpc package <ArrowRight className="size-4" />
                  </a>
                  <a href="https://github.com/binx-packages/protobuf" className="home-link inline-flex items-center gap-1">
                    The protobuf package <ArrowRight className="size-4" />
                  </a>
                  <Link href="/docs/protobuf" className="home-link inline-flex items-center gap-1">
                    Protocol Buffers guide <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: grpcCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["thrift"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Cable className="text-brand size-5" />
                  <h4 className="me-auto">thrift</h4>
                  <span className="home-tag">binx add github.com/binx-packages/thrift</span>
                </div>
                <p className="home-body mt-3">
                  Apache Thrift, written in BinX. It turns your <code className="font-mono">.thrift</code> files into typed clients and servers, so programs in
                  different languages call each other as if they were one.
                </p>
                <p className="home-body mt-3">
                  Binary, compact and JSON messages, framed, with headers, compressed or over HTTP, TLS with certificates on both sides, several services on one
                  port, and a server that sees by itself how each client speaks. Checked in both directions against the official Go library.
                </p>
                <p className="home-body mt-3">
                  Sizes in a message are never believed: memory, depth, silence and connections all have a limit from the start, and each one is a setting.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/thrift" className="home-link inline-flex items-center gap-1">
                    The thrift package <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: thriftFile + thriftCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["quic"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Zap className="text-brand size-5" />
                  <h4 className="me-auto">quic</h4>
                  <span className="home-tag">binx add github.com/binx-packages/quic</span>
                </div>
                <p className="home-body mt-3">
                  HTTP/3 for the web server you already have: one line, the same port and the same routes. A lost packet holds up only its own request, and a phone
                  that moves from Wi-Fi to mobile data keeps its connection.
                </p>
                <p className="home-body mt-3">
                  QUIC itself is here too, for clients, servers and protocols of your own. Always encrypted, with limits on what each visitor may take. Every line
                  covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/quic" className="home-link inline-flex items-center gap-1">
                    quic <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: quicCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["cors"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ShieldCheck className="text-brand size-5" />
                  <h4 className="me-auto">cors</h4>
                  <span className="home-tag">binx add github.com/binx-packages/cors</span>
                </div>
                <p className="home-body mt-3">
                  Which other sites may call your API from a browser.
                </p>
                <p className="home-body mt-3">
                  What can&apos;t be safe is refused when the program starts, with the reason. Checked in a real Chrome. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/cors" className="home-link inline-flex items-center gap-1">
                    cors <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: corsCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["limit"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Gauge className="text-brand size-5" />
                  <h4 className="me-auto">limit</h4>
                  <span className="home-tag">binx add github.com/binx-packages/limit</span>
                </div>
                <p className="home-body mt-3">
                  At most so many in a time: logins, requests, mails. It says who may go on, and how long the others have to wait.
                </p>
                <p className="home-body mt-3">
                  It says no, or waits for its turn, or counts how many run at once. One program keeps the count in memory, and several share it. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/limit" className="home-link inline-flex items-center gap-1">
                    limit <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: limitCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["throttle"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ShieldBan className="text-brand size-5" />
                  <h4 className="me-auto">throttle</h4>
                  <span className="home-tag">binx add github.com/binx-packages/throttle</span>
                </div>
                <p className="home-body mt-3">
                  Limits for the routes of a web server: who comes too often gets a 429.
                </p>
                <p className="home-body mt-3">
                  It counts by address, by a header such as an API key, or by what your function says. The answer tells when to come back, in the headers browsers and tools know. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/throttle" className="home-link inline-flex items-center gap-1">
                    throttle <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: throttleCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["retry"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <RotateCw className="text-brand size-5" />
                  <h4 className="me-auto">retry</h4>
                  <span className="home-tag">binx add github.com/binx-packages/retry</span>
                </div>
                <p className="home-body mt-3">
                  Tries again, with pauses, when a service is down for a moment. The pauses can grow, and are spread so that a thousand programs don&apos;t come back at once.
                </p>
                <p className="home-body mt-3">
                  A budget keeps your new tries from making an outage worse, and a breaker stops asking for a while. Only failures that can pass are tried again. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/retry" className="home-link inline-flex items-center gap-1">
                    retry <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: retryCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["openapi"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <BookOpenCheck className="text-brand size-5" />
                  <h4 className="me-auto">openapi</h4>
                  <span className="home-tag">binx add github.com/binx-packages/openapi</span>
                </div>
                <p className="home-body mt-3">
                  Your API describes itself, as with Swagger. Each route says what it takes and gives, and the package makes the OpenAPI document and a page where people read it.
                </p>
                <p className="home-body mt-3">
                  The same description guards the API: a request that doesn&apos;t fit it is refused before your code runs, with the reason for each field. It also reads and checks documents that others wrote. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/openapi" className="home-link inline-flex items-center gap-1">
                    openapi <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: openapiCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["httpmock"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FlaskConical className="text-brand size-5" />
                  <h4 className="me-auto">httpmock</h4>
                  <span className="home-tag">binx add github.com/binx-packages/httpmock</span>
                </div>
                <p className="home-body mt-3">
                  Pretends to be the servers your program calls, for its tests. No network, and no real server to start.
                </p>
                <p className="home-body mt-3">
                  Your program doesn&apos;t change, and no request gets out by accident. It can also record a real server once and play it back, without the passwords. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/httpmock" className="home-link inline-flex items-center gap-1">
                    httpmock <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: httpmockCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["template"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileCode className="text-brand size-5" />
                  <h4 className="me-auto">template</h4>
                  <span className="home-tag">binx add github.com/binx-packages/template</span>
                </div>
                <p className="home-body mt-3">
                  Templates in the Blade style: layouts, components, loops, conditions and escaping, for pages, emails and SMS. A template can&apos;t run code or read files.
                </p>
                <p className="home-body mt-3">
                  Money and dates the Quebec way by default, 80 functions and your own, and errors that name the line and the column. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/template" className="home-link inline-flex items-center gap-1">
                    template <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: templateCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["html"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <CodeXml className="text-brand size-5" />
                  <h4 className="me-auto">html</h4>
                  <span className="home-tag">binx add github.com/binx-packages/html</span>
                </div>
                <p className="home-body mt-3">
                  Pages read, searched with CSS, changed and written. And a visitor&apos;s text, cleaned.
                </p>
                <p className="home-body mt-3">
                  It reads HTML as a browser does, and twice as fast as Go. 6,000 attacks opened in Chrome after cleaning: none ran. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/html" className="home-link inline-flex items-center gap-1">
                    html <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: htmlCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["mail"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Inbox className="text-brand size-5" />
                  <h4 className="me-auto">mail</h4>
                  <span className="home-tag">binx add github.com/binx-packages/mail</span>
                </div>
                <p className="home-body mt-3">
                  Sending email, written in BinX: a message built once and sent by SMTP, Amazon SES, Mailgun, Postmark, Resend, SendGrid, Mailchimp
                  Transactional, Brevo, Mailjet, SparkPost, MailerSend, Gmail or Microsoft 365, with failover between them, set up from{" "}
                  <code className="font-mono">.env</code>. Bodies from HTML, text or Markdown files with Blade-style
                  placeholders, attachments, inline images, DKIM signatures (RSA and Ed25519).
                </p>
                <p className="home-body mt-3">
                  Each provider&apos;s extras where it has them: its templates, sending later, open and click tracking, test mode, suppression lists, and
                  webhooks read into one event type after checking each provider&apos;s signature. Messages can go through the queue, inside the same database
                  transaction as your data, and a fake mailer records them in tests. Every line covered.
                </p>
                <a href="https://github.com/binx-packages/mail" className="home-link mt-5 inline-flex items-center gap-1">
                  The mail package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: mailCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["mime"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Package className="text-brand size-5" />
                  <h4 className="me-auto">mime</h4>
                  <span className="home-tag">binx add github.com/binx-packages/mime</span>
                </div>
                <p className="home-body mt-3">
                  What kind of file something is, by its name and by its content. Made for what visitors upload: it finds the script that calls itself a photo.
                </p>
                <p className="home-body mt-3">
                  1,475 extensions, about 300 types known by their content, and the headers of a download. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/mime" className="home-link inline-flex items-center gap-1">
                    mime <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: mimeCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["dns"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Signpost className="text-brand size-5" />
                  <h4 className="me-auto">dns</h4>
                  <span className="home-tag">binx add github.com/binx-packages/dns</span>
                </div>
                <p className="home-body mt-3">
                  The names of the internet: find addresses and mail servers, ask any server, or run a name server of your own.
                </p>
                <p className="home-body mt-3">
                  It asks over UDP, TCP, TLS and HTTPS, and can check signed answers from the root on (DNSSEC). It reads, changes and signs zones, and copies them to and from other servers. Compared with Go&apos;s library and BIND on thousands of cases. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/dns" className="home-link inline-flex items-center gap-1">
                    dns <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: dnsCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["ip"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Network className="text-brand size-5" />
                  <h4 className="me-auto">ip</h4>
                  <span className="home-tag">binx add github.com/binx-packages/ip</span>
                </div>
                <p className="home-body mt-3">
                  Addresses, networks, and sets and tables of them.
                </p>
                <p className="home-body mt-3">
                  It sees through the ways to hide a private address, so a server doesn&apos;t fetch its own secrets for a visitor. Compared with Go, Python and Node. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/ip" className="home-link inline-flex items-center gap-1">
                    ip <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: ipCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["idna"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Globe2 className="text-brand size-5" />
                  <h4 className="me-auto">idna</h4>
                  <span className="home-tag">binx add github.com/binx-packages/idna</span>
                </div>
                <p className="home-body mt-3">
                  Internet names in every alphabet: <code>café.ca</code> for people, <code>xn--caf-dma.ca</code> for machines. Also which part of a name somebody registered.
                </p>
                <p className="home-body mt-3">
                  Some letters look the same and aren&apos;t, and people use them to copy a bank&apos;s name. <code>looks_like</code> finds such a name, and <code>display</code> shows it so that nobody is fooled. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/idna" className="home-link inline-flex items-center gap-1">
                    idna <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: idnaCode }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "databases",
                title: "Databases and cache",
                text: "Where your data lives, and how it changes over time.",
                cards: [
                  {
                    names: ["postgres"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Database className="text-brand size-5" />
                  <h4 className="me-auto">postgres</h4>
                  <span className="home-tag">binx add github.com/binx-packages/postgres</span>
                </div>
                <p className="home-body mt-3">
                  A PostgreSQL client written in BinX: a pool shared by many processes, transactions that can&apos;t be left open, prepared statements with
                  binary results, COPY, LISTEN/NOTIFY, time limits and cancelling. Values travel apart from the SQL, so there&apos;s no SQL injection, and NULL
                  is <code className="font-mono">none</code>.
                </p>
                <p className="home-body mt-3">
                  Logs in with SCRAM-SHA-256 (the password never crosses the network), MD5 or a password, and TLS certificates are always checked. Failures have
                  a kind (<code className="font-mono">Conflict</code> for a duplicate, <code className="font-mono">Unauthorized</code> for a wrong password).
                  Several servers in one address follow a failover or send reads to standbys, and <code className="font-mono">postgres.shards</code> spreads
                  rows over databases by a key. Tested against PostgreSQL 14 to 18, every line covered.
                </p>
                <a href="https://github.com/binx-packages/postgres" className="home-link mt-5 inline-flex items-center gap-1">
                  The postgres package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: postgresCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["mysql"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Database className="text-brand size-5" />
                  <h4 className="me-auto">mysql</h4>
                  <span className="home-tag">binx add github.com/binx-packages/mysql</span>
                </div>
                <p className="home-body mt-3">
                  A MySQL and MariaDB client written in BinX, with the same API as <code className="font-mono">postgres</code>: every password login (MySQL
                  8&apos;s fast login, and the server&apos;s RSA key when there&apos;s no TLS), TLS with certificates always checked, values sent apart from the
                  SQL, transactions that can&apos;t be left open, prepared statements and failures with a kind.
                </p>
                <p className="home-body mt-3">
                  A pool shared by every process, a primary and its replicas in one address, shards that spread rows over databases by a key, time limits that
                  cancel the query on the server, and traces for OpenTelemetry. Every line covered, against MySQL 8.0 to 9 and MariaDB 10.6 to 11.8.
                </p>
                <a href="https://github.com/binx-packages/mysql" className="home-link mt-5 inline-flex items-center gap-1">
                  The mysql package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: mysqlCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["sqlserver"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Database className="text-brand size-5" />
                  <h4 className="me-auto">sqlserver</h4>
                  <span className="home-tag">binx add github.com/binx-packages/sqlserver</span>
                </div>
                <p className="home-body mt-3">
                  Microsoft SQL Server and Azure SQL. Rows fill your own types, a pool shares a few connections among many processes, and bulk loads, procedures and tables as
                  values are here too.
                </p>
                <p className="home-body mt-3">
                  Encrypted from the start, with the certificate checked. Values never become SQL, and a password doesn&apos;t go out in the open unless you say so twice.
                </p>
                <p className="home-body mt-3">
                  Written from Microsoft&apos;s specification and tested with a pretend server, which Go&apos;s and Rust&apos;s own clients accept as well: not tried on a real one
                  yet. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/sqlserver" className="home-link inline-flex items-center gap-1">
                    The sqlserver package <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: sqlserverCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["mongodb"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Database className="text-brand size-5" />
                  <h4 className="me-auto">mongodb</h4>
                  <span className="home-tag">binx add github.com/binx-packages/mongodb</span>
                </div>
                <p className="home-body mt-3">
                  Your own types as MongoDB documents. Filters, changes and pipelines have a function for each operator, and what a visitor types is always a
                  value, so it can&apos;t become a command.
                </p>
                <p className="home-body mt-3">
                  It follows replica sets and sharded clusters by itself, and tries again when a server steps down, without writing twice. Transactions, streams
                  of changes and files of any size are here too. Tested against MongoDB 6, 7 and 8, every line covered.
                </p>
                <a href="https://github.com/binx-packages/mongodb" className="home-link mt-5 inline-flex items-center gap-1">
                  The mongodb package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: mongodbCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["cassandra"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Layers className="text-brand size-5" />
                  <h4 className="me-auto">cassandra</h4>
                  <span className="home-tag">binx add github.com/binx-packages/cassandra</span>
                </div>
                <p className="home-body mt-3">
                  A client for Apache Cassandra and ScyllaDB, written in BinX. It finds the whole cluster from one address, asks the server that has the row, and goes on
                  when servers leave and join.
                </p>
                <p className="home-body mt-3">
                  Every type of CQL, batches, lightweight transactions, pages for any number of rows, and second tries only where nothing can happen twice.
                </p>
                <p className="home-body mt-3">
                  Values never become CQL, and a password never goes out without TLS. Written from the specification and tested with a pretend cluster: not tried on a
                  real one yet.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/cassandra" className="home-link inline-flex items-center gap-1">
                    The cassandra package <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: cassandraCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["redis"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Zap className="text-brand size-5" />
                  <h4 className="me-auto">redis</h4>
                  <span className="home-tag">binx add github.com/binx-packages/redis</span>
                </div>
                <p className="home-body mt-3">
                  A Redis and Valkey client written in BinX: RESP3, TLS and ACL users, every command through <code className="font-mono">do</code> and typed
                  helpers for the common ones, pipelines, transactions with <code className="font-mono">watch</code>, scripts, streams with consumer groups, and
                  pub/sub that reconnects by itself.
                </p>
                <p className="home-body mt-3">
                  A pool shared by every process, Sentinel that follows failovers, and Cluster that follows slots as they move (MOVED, ASK, pipelines split
                  between nodes, sharded channels, reads from replicas), a Ring for caches spread over servers, and client-side caching that answers repeated
                  reads from memory, kept right by Redis. A connection that misses its time limit is closed, so a late answer can never be read as the next
                  command&apos;s. Every line covered, against Redis 6.2 to 8 and Valkey 8.
                </p>
                <a href="https://github.com/binx-packages/redis" className="home-link mt-5 inline-flex items-center gap-1">
                  The redis package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: redisCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["migrate"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Database className="text-brand size-5" />
                  <h4 className="me-auto">migrate</h4>
                  <span className="home-tag">binx add github.com/binx-packages/migrate</span>
                </div>
                <p className="home-body mt-3">
                  Database migrations on PostgreSQL, MySQL, MariaDB and SQLite: SQL files or BinX functions,
                  up, down, rollback by batch, fresh, status, seeders, schema dumps and squashing.
                </p>
                <p className="home-body mt-3">
                  Each migration runs in a transaction where the database allows it, and a lock keeps two servers deploying at once from running the same one
                  twice. Every line covered, against PostgreSQL 14 to 18, MySQL 8.0, 8.4 and 9, and MariaDB 10.6 to 11.8.
                </p>
                <a href="https://github.com/binx-packages/migrate" className="home-link mt-5 inline-flex items-center gap-1">
                  The migrate package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: migrateCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["cache"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <MemoryStick className="text-brand size-5" />
                  <h4 className="me-auto">cache</h4>
                  <span className="home-tag">binx add github.com/binx-packages/cache</span>
                </div>
                <p className="home-body mt-3">
                  Values that are slow to get, kept for a while for all the processes of a program. Tags, locks, counters and limits.
                </p>
                <p className="home-body mt-3">
                  When 100 processes ask for the same missing value, one computes it and the others wait for the answer. Reading a value takes 34 nanoseconds on an Apple M1. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/cache" className="home-link inline-flex items-center gap-1">
                    cache <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: cacheCode }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "queues",
                title: "Queues and jobs",
                text: "Work that happens later, on another machine, or every night at two.",
                cards: [
                  {
                    names: ["queue"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ListChecks className="text-brand size-5" />
                  <h4 className="me-auto">queue</h4>
                  <span className="home-tag">binx add github.com/binx-packages/queue</span>
                </div>
                <p className="home-body mt-3">
                  Background jobs that survive restarts, stored in PostgreSQL, MySQL, SQLite or Redis. A job pushed inside a transaction exists only if the transaction commits, workers wake the moment it&apos;s pushed, and two
                  workers never take the same job.
                </p>
                <p className="home-body mt-3">
                  Failed jobs are tried again, waiting longer each time, and set aside as dead after their last try, never lost. Unique jobs, delays,
                  priorities, time limits and cron schedules that run once however many workers there are. Each job runs in its own process, and its trace joins
                  the request that pushed it. Every line covered, against PostgreSQL 14 to 18.
                </p>
                <a href="https://github.com/binx-packages/queue" className="home-link mt-5 inline-flex items-center gap-1">
                  The queue package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: queueCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["queue-redis"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Zap className="text-brand size-5" />
                  <h4 className="me-auto">queue-redis</h4>
                  <span className="home-tag">binx add github.com/binx-packages/queue-redis</span>
                </div>
                <p className="home-body mt-3">
                  The queue&apos;s jobs in Redis, Valkey or a Redis Cluster, with the same API as on PostgreSQL: switching is one line. Every change to a job is
                  one Lua script, so two workers never take the same job, and workers wake the moment a job is pushed, through pub/sub.
                </p>
                <p className="home-body mt-3">
                  Passes the queue&apos;s own store test, the one every backend must pass. Every line covered, against Redis 6.2, 7.2, 7.4 and 8, Valkey 8, and
                  a three-node cluster.
                </p>
                <a href="https://github.com/binx-packages/queue-redis" className="home-link mt-5 inline-flex items-center gap-1">
                  The queue-redis package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: queueRedisCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["queue-mysql"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Database className="text-brand size-5" />
                  <h4 className="me-auto">queue-mysql</h4>
                  <span className="home-tag">binx add github.com/binx-packages/queue-mysql</span>
                </div>
                <p className="home-body mt-3">
                  The queue&apos;s jobs in MySQL or MariaDB: taken with <code>SKIP LOCKED</code>, so workers never wait on each other, and pushed inside your
                  own transaction, so a job exists only if the order it belongs to was saved.
                </p>
                <p className="home-body mt-3">
                  Passes the queue&apos;s own store test. Every line covered, against MySQL 8.0, 8.4 and 9, and MariaDB 10.6, 10.11, 11.4 and 11.8.
                </p>
                <a href="https://github.com/binx-packages/queue-mysql" className="home-link mt-5 inline-flex items-center gap-1">
                  The queue-mysql package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: queueMysqlCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["queue-beanstalkd", "queue-sqs", "queue-rabbitmq", "queue-nats"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Network className="text-brand size-5" />
                  <h4 className="me-auto">queue on a message broker</h4>
                </div>
                <p className="home-body mt-3">
                  The same queue on{" "}
                  <a href="https://github.com/binx-packages/queue-sqs" className="text-brand">
                    Amazon SQS
                  </a>
                  ,{" "}
                  <a href="https://github.com/binx-packages/queue-beanstalkd" className="text-brand">
                    Beanstalkd
                  </a>
                  ,{" "}
                  <a href="https://github.com/binx-packages/queue-rabbitmq" className="text-brand">
                    RabbitMQ
                  </a>{" "}
                  or{" "}
                  <a href="https://github.com/binx-packages/queue-nats" className="text-brand">
                    NATS JetStream
                  </a>
                  , each its own package. Delays of any length (past SQS&apos;s 15 minutes, on RabbitMQ without plugins), retries with their count, dead jobs
                  kept with their error, and a stuck job given back after its own time limit.
                </p>
                <p className="home-body mt-3">
                  Each passes the queue&apos;s broker test, with every line covered, against ElasticMQ 1.6 and 1.7, Beanstalkd 1.12 and 1.13, RabbitMQ 4.3 and
                  4.4, and NATS 2.10 to 2.12. What a broker can&apos;t do (looking a job up by id, listing jobs) is said plainly in its guide.
                </p>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: brokersCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["beanstalkd"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Inbox className="text-brand size-5" />
                  <h4 className="me-auto">beanstalkd</h4>
                  <span className="home-tag">binx add github.com/binx-packages/beanstalkd</span>
                </div>
                <p className="home-body mt-3">
                  A Beanstalkd client written in BinX: every command (put, reserve, release, bury, kick, peek, stats, pausing tubes), names checked so a tube
                  can never add a second command, and failures with a kind.
                </p>
                <p className="home-body mt-3">
                  A pool that every process shares for putting and looking, a worker&apos;s own connection for reserving, time limits, and traces for
                  OpenTelemetry. Every line covered, against Beanstalkd 1.12 and 1.13.
                </p>
                <a href="https://github.com/binx-packages/beanstalkd" className="home-link mt-5 inline-flex items-center gap-1">
                  The beanstalkd package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: beanstalkdCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["rabbitmq"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Inbox className="text-brand size-5" />
                  <h4 className="me-auto">rabbitmq</h4>
                  <span className="home-tag">binx add github.com/binx-packages/rabbitmq</span>
                </div>
                <p className="home-body mt-3">
                  A RabbitMQ client written in BinX: AMQP 0-9-1 with exchanges, quorum queues and streams, publisher confirms, transactions, TLS with client
                  certificates, and failures with a kind.
                </p>
                <p className="home-body mt-3">
                  Automatic recovery: a lost connection opens again by itself, with its channels, queues, bindings and consumers set up as before. One
                  connection shared by many processes, time limits, and traces for OpenTelemetry. Every line covered, against RabbitMQ 4.3 and 4.4.
                </p>
                <a href="https://github.com/binx-packages/rabbitmq" className="home-link mt-5 inline-flex items-center gap-1">
                  The rabbitmq package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: rabbitmqCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["sqs", "aws"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Cloud className="text-brand size-5" />
                  <h4 className="me-auto">sqs</h4>
                  <span className="home-tag">binx add github.com/binx-packages/sqs</span>
                </div>
                <p className="home-body mt-3">
                  Amazon SQS, written in BinX: all 23 operations of its API, standard and FIFO queues, attributes, batches, long polling, dead-letter queues and
                  moving their messages back. Every message&apos;s MD5 is checked, body and attributes, so a message changed on the way is never read.
                </p>
                <p className="home-body mt-3">
                  Built on{" "}
                  <a href="https://github.com/binx-packages/aws" className="text-foreground font-medium">
                    aws
                  </a>
                  , which finds credentials and the region as the AWS SDKs do (environment, profiles, roles, web identity, SSO, ECS, EKS, EC2), keeps temporary
                  credentials fresh, and signs requests, checked against AWS&apos;s own examples. Every line covered, against ElasticMQ 1.6 and 1.7.
                </p>
                <a href="https://github.com/binx-packages/sqs" className="home-link mt-5 inline-flex items-center gap-1">
                  The sqs package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: sqsCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["kafka"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Waypoints className="text-brand size-5" />
                  <h4 className="me-auto">kafka</h4>
                  <span className="home-tag">binx add github.com/binx-packages/kafka</span>
                </div>
                <p className="home-body mt-3">
                  A Kafka client written in BinX: a producer that never writes twice when it retries, consumer groups that share the work and take it over when one stops, topics and offsets to manage, and gzip, snappy, lz4 or zstd.
                </p>
                <p className="home-body mt-3">
                  TLS, client certificates, SCRAM and OAuth. Tested against Redpanda and Apache Kafka; every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/kafka" className="home-link inline-flex items-center gap-1">
                    kafka <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: kafkaCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["nats"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Network className="text-brand size-5" />
                  <h4 className="me-auto">nats</h4>
                  <span className="home-tag">binx add github.com/binx-packages/nats</span>
                </div>
                <p className="home-body mt-3">
                  A NATS client written in BinX: publish and subscribe, request and reply, JetStream streams and consumers, ordered and push consumers, the
                  key-value and object stores, and services. Logs in with a token, a user and password, NKeys or a <code className="font-mono">.creds</code>{" "}
                  file, over TLS.
                </p>
                <p className="home-body mt-3">
                  Reconnects on its own, keeping what was published meanwhile, and follows the servers its cluster announces.
                  Every line covered, against NATS 2.10, 2.11 and 2.12.
                </p>
                <a href="https://github.com/binx-packages/nats" className="home-link mt-5 inline-flex items-center gap-1">
                  The nats package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: natsCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["cron"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <CalendarClock className="text-brand size-5" />
                  <h4 className="me-auto">cron</h4>
                  <span className="home-tag">binx add github.com/binx-packages/cron</span>
                </div>
                <p className="home-body mt-3">
                  Work at certain hours, inside your own program: no line in the server&apos;s crontab.
                </p>
                <p className="home-body mt-3">
                  On the night when the clocks change, a job at 02:30 is neither lost nor run twice. It says a rule in words, and when it comes next. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/cron" className="home-link inline-flex items-center gap-1">
                    cron <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: cronCode }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "security",
                title: "Login and security",
                text: "Who somebody is, and proof that nothing was changed.",
                cards: [
                  {
                    names: ["webauthn", "x509", "cbor"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Fingerprint className="text-brand size-5" />
                  <h4 className="me-auto">webauthn, x509 and cbor</h4>
                  <span className="home-tag">binx add github.com/binx-packages/webauthn</span>
                </div>
                <p className="home-body mt-3">
                  Passkeys: your users sign up and sign in with their fingerprint, their face or a security key, with no password to steal. Every check of the specification, with ES256, RS256 and EdDSA keys.
                </p>
                <p className="home-body mt-3">
                  It stands on two packages you can use alone: x509 reads, checks and makes certificates, and cbor reads and writes CBOR. Tested with the specification&apos;s examples and a real browser; every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/webauthn" className="home-link inline-flex items-center gap-1">
                    webauthn <ArrowRight className="size-4" />
                  </a>
                  <a href="https://github.com/binx-packages/x509" className="home-link inline-flex items-center gap-1">
                    x509 <ArrowRight className="size-4" />
                  </a>
                  <a href="https://github.com/binx-packages/cbor" className="home-link inline-flex items-center gap-1">
                    cbor <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: webauthnCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["oauth"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <LogIn className="text-brand size-5" />
                  <h4 className="me-auto">oauth</h4>
                  <span className="home-tag">binx add github.com/binx-packages/oauth</span>
                </div>
                <p className="home-body mt-3">
                  Signing in with Google, GitHub, Microsoft, Apple or a company&apos;s account: two routes and a few lines. 15 providers by name.
                </p>
                <p className="home-body mt-3">
                  The safe way is the default, and nothing has to be remembered. Tried with real servers, and with each attack that the standard describes. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/oauth" className="home-link inline-flex items-center gap-1">
                    oauth <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: oauthCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["jwt", "jwks"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <KeyRound className="text-brand size-5" />
                  <h4 className="me-auto">jwt and jwks</h4>
                  <span className="home-tag">binx add github.com/binx-packages/jwt</span>
                </div>
                <p className="home-body mt-3">
                  Signed tokens for logins. The key decides the algorithm, never the token, so the known attacks have nothing to hold on to. It needs no permission: it reaches no network and no files.
                </p>
                <p className="home-body mt-3">
                  jwks checks the tokens of Google, Auth0, Keycloak and other sign-in services, and keeps their public keys fresh. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/jwt" className="home-link inline-flex items-center gap-1">
                    jwt <ArrowRight className="size-4" />
                  </a>
                  <a href="https://github.com/binx-packages/jwks" className="home-link inline-flex items-center gap-1">
                    jwks <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: jwtCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["otp"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Smartphone className="text-brand size-5" />
                  <h4 className="me-auto">otp</h4>
                  <span className="home-tag">binx add github.com/binx-packages/otp</span>
                </div>
                <p className="home-body mt-3">
                  The 6-digit codes that a phone shows, for signing in. It makes the secret, its link for a QR code, and refuses a code that was already used.
                </p>
                <p className="home-body mt-3">
                  No code works twice, and no error message has a secret in it. Recovery codes on paper too. Checked with the standards&apos; own numbers. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/otp" className="home-link inline-flex items-center gap-1">
                    otp <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: otpCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["vault"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <LockKeyhole className="text-brand size-5" />
                  <h4 className="me-auto">vault</h4>
                  <span className="home-tag">binx add github.com/binx-packages/vault</span>
                </div>
                <p className="home-body mt-3">
                  Passwords, keys and certificates from HashiCorp Vault and OpenBao. It signs in, keeps its token good, and replaces a password before it ends, while your
                  program runs.
                </p>
                <p className="home-body mt-3">
                  The token goes only to the servers you name, and what is secret stays out of messages and logs. It was written from the public documentation and is tested
                  against pretend servers, not yet with a real one. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/vault" className="home-link inline-flex items-center gap-1">
                    vault <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: vaultCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["ldap"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <IdCard className="text-brand size-5" />
                  <h4 className="me-auto">ldap</h4>
                  <span className="home-tag">binx add github.com/binx-packages/ldap</span>
                </div>
                <p className="home-body mt-3">
                  People sign in to your program with the account they have at work: OpenLDAP, Active Directory, FreeIPA. It also finds and changes people and groups, and can
                  follow what changes.
                </p>
                <p className="home-body mt-3">
                  A name that somebody types can never change the question, and a wrong name and a wrong password get the same answer. Passwords go only over TLS.
                </p>
                <p className="home-body mt-3">
                  Tested with a real OpenLDAP. What only Active Directory does was tried with a pretend server, not a real one yet. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/ldap" className="home-link inline-flex items-center gap-1">
                    ldap <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: ldapCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["hash"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Hash className="text-brand size-5" />
                  <h4 className="me-auto">hash</h4>
                  <span className="home-tag">binx add github.com/binx-packages/hash</span>
                </div>
                <p className="home-body mt-3">
                  Short names for things: a key for a cache, an ETag, which server has this key. XXH3, MurmurHash3, SipHash, and 112 kinds of CRC.
                </p>
                <p className="home-body mt-3">
                  The same answers as Rust&apos;s and Go&apos;s for every length up to 4,300 bytes. For passwords and signatures, there&apos;s the standard library&apos;s crypto. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/hash" className="home-link inline-flex items-center gap-1">
                    hash <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: hashCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["blake3"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Fingerprint className="text-brand size-5" />
                  <h4 className="me-auto">blake3</h4>
                  <span className="home-tag">binx add github.com/binx-packages/blake3</span>
                </div>
                <p className="home-body mt-3">
                  The BLAKE3 hash: is this file the one that was sent? A file of any size, on several cores, without having it in memory.
                </p>
                <p className="home-body mt-3">
                  It also signs messages between your programs, makes one key for each use, and checks a list of files that a stranger sent without leaving its folder. The official answers, and every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/blake3" className="home-link inline-flex items-center gap-1">
                    blake3 <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: blake3Code }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "formats",
                title: "Data formats",
                text: "Read and write what other programs give you.",
                cards: [
                  {
                    names: ["jsonvalue", "jsonschema"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Braces className="text-brand size-5" />
                  <h4 className="me-auto">jsonvalue and jsonschema</h4>
                  <span className="home-tag">binx add github.com/binx-packages/jsonvalue</span>
                </div>
                <p className="home-body mt-3">
                  JSON whose shape you don&apos;t know beforehand: read it into a tree, walk it with simple paths, change it and write it back, with every number kept as it was written.
                </p>
                <p className="home-body mt-3">
                  jsonschema checks documents against a JSON Schema (drafts 2020-12, 2019-09 and 7) and passes the official test suite of all three. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/jsonvalue" className="home-link inline-flex items-center gap-1">
                    jsonvalue <ArrowRight className="size-4" />
                  </a>
                  <a href="https://github.com/binx-packages/jsonschema" className="home-link inline-flex items-center gap-1">
                    jsonschema <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: jsonCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["jsonpatch"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileDiff className="text-brand size-5" />
                  <h4 className="me-auto">jsonpatch</h4>
                  <span className="home-tag">binx add github.com/binx-packages/jsonpatch</span>
                </div>
                <p className="home-body mt-3">
                  JSON Patch, merge patches and JSON Pointer: only what changed travels.
                </p>
                <p className="home-body mt-3">
                  It also makes the patch from two documents, and sees when an item only moved along. Checked with 14,000 cases against Go and Rust. A small patch can&apos;t grow into a huge document. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/jsonpatch" className="home-link inline-flex items-center gap-1">
                    jsonpatch <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: jsonpatchCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["jmespath"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <TextSearch className="text-brand size-5" />
                  <h4 className="me-auto">jmespath</h4>
                  <span className="home-tag">binx add github.com/binx-packages/jmespath</span>
                </div>
                <p className="home-body mt-3">
                  Asks JSON a question: filters, sorting, sums and new objects, in one line of text.
                </p>
                <p className="home-body mt-3">
                  The language that the AWS command line uses, with functions of your own beside its own. All 908 cases of the official test suite pass. A question from a stranger has limits on its size and its work. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/jmespath" className="home-link inline-flex items-center gap-1">
                    jmespath <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: jmespathCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["yaml"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileCog className="text-brand size-5" />
                  <h4 className="me-auto">yaml</h4>
                  <span className="home-tag">binx add github.com/binx-packages/yaml</span>
                </div>
                <p className="home-body mt-3">
                  Settings files: read one into your own type, or change a single value while every comment and space stays as it was.
                </p>
                <p className="home-body mt-3">
                  It passes all 402 cases of the official YAML test suite. The word <code>no</code> stays a text, and hostile files run into limits. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/yaml" className="home-link inline-flex items-center gap-1">
                    yaml <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: yamlCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["toml"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileSliders className="text-brand size-5" />
                  <h4 className="me-auto">toml</h4>
                  <span className="home-tag">binx add github.com/binx-packages/toml</span>
                </div>
                <p className="home-body mt-3">
                  TOML settings files: read one into your own type, or change a single value while every comment and space stays as it was.
                </p>
                <p className="home-body mt-3">
                  It passes all 785 cases of the official TOML test suite, and names every wrong value at once, with its line. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/toml" className="home-link inline-flex items-center gap-1">
                    toml <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: tomlCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["ini"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Settings2 className="text-brand size-5" />
                  <h4 className="me-auto">ini</h4>
                  <span className="home-tag">binx add github.com/binx-packages/ini</span>
                </div>
                <p className="home-body mt-3">
                  Simple settings files: .ini, .cfg, .gitconfig, .properties and php.ini.
                </p>
                <p className="home-body mt-3">
                  They fill your own types, and a change keeps the comments and the order of the file. Each dialect is read as the program that owns it reads it, compared on more than 13,000 files. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/ini" className="home-link inline-flex items-center gap-1">
                    ini <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: iniCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["hcl"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Blocks className="text-brand size-5" />
                  <h4 className="me-auto">hcl</h4>
                  <span className="home-tag">binx add github.com/binx-packages/hcl</span>
                </div>
                <p className="home-body mt-3">
                  The files of Terraform, Packer and Nomad: read into your own types, worked out, changed and written. Also for settings of your own that need a variable or a sum.
                </p>
                <p className="home-body mt-3">
                  A change keeps the comments and the layout. The 102 usual functions are off until you allow them, and size, depth and work have limits, so a file from a stranger does no harm. A mistake says its line, its column and what to do. Every line covered by tests, on Linux and on a Mac.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/hcl" className="home-link inline-flex items-center gap-1">
                    hcl <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: hclCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["csv"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Table className="text-brand size-5" />
                  <h4 className="me-auto">csv</h4>
                  <span className="home-tag">binx add github.com/binx-packages/csv</span>
                </div>
                <p className="home-body mt-3">
                  Files of rows, as spreadsheets and banks give them, into your types and back.
                </p>
                <p className="home-body mt-3">
                  It says which line and column is wrong, guesses the format when asked, and reads files bigger than the memory. It reads over a gigabyte a second. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/csv" className="home-link inline-flex items-center gap-1">
                    csv <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: csvCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["xml"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileCode className="text-brand size-5" />
                  <h4 className="me-auto">xml</h4>
                  <span className="home-tag">binx add github.com/binx-packages/xml</span>
                </div>
                <p className="home-body mt-3">
                  XML, written in BinX: a pull reader for documents of any size, one record at a time, and a tree with simple paths (<code>alert/info[language=&apos;fr-CA&apos;]/headline</code>) for those that fit in memory. Namespaces, entities, UTF-16 and Latin encodings, and a writer that refuses anything that wouldn&apos;t read back.
                </p>
                <p className="home-body mt-3">
                  Safe by default: no external entities (no XXE), no billion laughs, limits on depth and size, and errors that give the line and column. Passes 1,143 of the W3C suite&apos;s 1,149 tests; every line covered.
                </p>
                <a href="https://github.com/binx-packages/xml" className="home-link mt-5 inline-flex items-center gap-1">
                  The xml package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: xmlCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["msgpack"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Package className="text-brand size-5" />
                  <h4 className="me-auto">msgpack</h4>
                  <span className="home-tag">binx add github.com/binx-packages/msgpack</span>
                </div>
                <p className="home-body mt-3">
                  MessagePack, the binary cousin of JSON: smaller, with bytes and moments of its own. Your types go in and come back out.
                </p>
                <p className="home-body mt-3">
                  The same bytes as Go and Rust on thousands of random values, and safe on hostile data. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/msgpack" className="home-link inline-flex items-center gap-1">
                    msgpack <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: msgpackCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["encoding"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Binary className="text-brand size-5" />
                  <h4 className="me-auto">encoding</h4>
                  <span className="home-tag">binx add github.com/binx-packages/encoding</span>
                </div>
                <p className="home-body mt-3">
                  Bytes as text, and back: base32, base58, base85, base45 and 22 others, or your own alphabet. Also bech32, multibase, quoted-printable for mails, and a hexdump.
                </p>
                <p className="home-body mt-3">
                  A wrong text says which character is wrong, and where. Big files go piece by piece. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/encoding" className="home-link inline-flex items-center gap-1">
                    encoding <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: encodingCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["cobol"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Landmark className="text-brand size-5" />
                  <h4 className="me-auto">cobol</h4>
                  <span className="home-tag">binx add github.com/binx-packages/cobol</span>
                </div>
                <p className="home-body mt-3">
                  Mainframe records as they are: copybooks (fields by name, fixed or free format), packed decimals (COMP-3), big-endian binary (COMP), zoned
                  digits and EBCDIC text, read into exact <code className="font-mono">Decimal</code> values. Bad packed data stops the program with a message,
                  as it stops a mainframe, instead of becoming a wrong total.
                </p>
                <p className="home-body mt-3">
                  Totalling 2 GB of mainframe records (21.5 million): 0.28 s in a BinX build with every check on, 10.79 s in GnuCOBOL, with the same totals. 38
                  times faster.
                </p>
                <Link href="/docs/use-cases#a-modern-replacement-for-cobol" className="home-link mt-5 inline-flex items-center gap-1">
                  Replacing COBOL with BinX <ArrowRight className="size-4" />
                </Link>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: cobolCode }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "files",
                title: "Files and compression",
                text: "Find them, watch them, pack them, and keep them in the cloud.",
                cards: [
                  {
                    names: ["files"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FolderTree className="text-brand size-5" />
                  <h4 className="me-auto">files</h4>
                  <span className="home-tag">binx add github.com/binx-packages/files</span>
                </div>
                <p className="home-body mt-3">
                  Many files at once: find them, copy or move whole folders, compare, add up their sizes.
                </p>
                <p className="home-body mt-3">
                  A copy never leaves half a file, and removing a folder never reaches what a link leads to. It knows your <code>.gitignore</code>. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/files" className="home-link inline-flex items-center gap-1">
                    files <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: filesCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["glob"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Asterisk className="text-brand size-5" />
                  <h4 className="me-auto">glob</h4>
                  <span className="home-tag">binx add github.com/binx-packages/glob</span>
                </div>
                <p className="home-body mt-3">
                  Patterns for paths, like <code>src/**/*.bx</code>, and the rules of <code>.gitignore</code>, read as git reads them.
                </p>
                <p className="home-body mt-3">
                  No pattern is slow, whoever wrote it, so one from a visitor is safe to use. It looks at no disk and asks for no permission. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/glob" className="home-link inline-flex items-center gap-1">
                    glob <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: globCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["watch"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Eye className="text-brand size-5" />
                  <h4 className="me-auto">watch</h4>
                  <span className="home-tag">binx add github.com/binx-packages/watch</span>
                </div>
                <p className="home-body mt-3">
                  Know when files change, and follow a log as it grows: for tools that rebuild, folders where orders arrive, and settings that are read again.
                </p>
                <p className="home-body mt-3">
                  Whole folders, with patterns and .gitignore. A save, a rename or a hundred files at once are told as you would say it. A log goes on after it&apos;s rotated or emptied, and a folder that is removed is followed again when it comes back. Every line covered by tests, on Linux and on a Mac.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/watch" className="home-link inline-flex items-center gap-1">
                    watch <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: watchCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["s3"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Archive className="text-brand size-5" />
                  <h4 className="me-auto">s3</h4>
                  <span className="home-tag">binx add github.com/binx-packages/s3</span>
                </div>
                <p className="home-body mt-3">
                  File storage on Amazon S3, MinIO, RustFS and whatever speaks the same language: upload, download, list, copy, delete, and links that expire. Files of any size go in parts, and a download cut half way goes on where it stopped.
                </p>
                <p className="home-body mt-3">
                  Credentials and regions as Amazon&apos;s own tools find them. Tested against MinIO and RustFS, and on a network that breaks 200 different ways; every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/s3" className="home-link inline-flex items-center gap-1">
                    s3 <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: s3Code }} />
            </article>
                    ),
                  },
                  {
                    names: ["zip"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileArchive className="text-brand size-5" />
                  <h4 className="me-auto">zip</h4>
                  <span className="home-tag">binx add github.com/binx-packages/zip</span>
                </div>
                <p className="home-body mt-3">
                  ZIP archives, written in BinX: read, list, extract and write the format of feed downloads, office files and every &ldquo;download all&rdquo; button. ZIP64 for archives over 4 GB, deflate, UTF-8 names, times, Unix modes and traditional encryption. What it writes, the usual tools open.
                </p>
                <p className="home-body mt-3">
                  Safe by default: no zip slip, no zip bombs, every CRC and offset checked before use, and big entries extracted to disk as they&apos;re decompressed. Tested on thousands of damaged archives; every line covered.
                </p>
                <a href="https://github.com/binx-packages/zip" className="home-link mt-5 inline-flex items-center gap-1">
                  The zip package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: zipCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["tar"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Package className="text-brand size-5" />
                  <h4 className="me-auto">tar</h4>
                  <span className="home-tag">binx add github.com/binx-packages/tar</span>
                </div>
                <p className="home-body mt-3">
                  Reads and writes tar archives, .tar.gz included, in memory or bigger than it.
                </p>
                <p className="home-body mt-3">
                  Made for archives of strangers: limits are on by default, and damage is an error, never a crash. It lists 20,000 files as quickly as Rust, and three times as fast as Go. No permission needed. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/tar" className="home-link inline-flex items-center gap-1">
                    tar <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: tarCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["tarball"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FolderTree className="text-brand size-5" />
                  <h4 className="me-auto">tarball</h4>
                  <span className="home-tag">binx add github.com/binx-packages/tarball</span>
                </div>
                <p className="home-body mt-3">
                  Folders into archives, and archives into folders. Never beside them.
                </p>
                <p className="home-body mt-3">
                  Names with ../ and links that lead out are refused, even when somebody swaps a folder for a link while it works. It extracts 5,000 small files a little faster than Go and Rust. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/tarball" className="home-link inline-flex items-center gap-1">
                    tarball <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: tarballCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["zstd", "lz4", "snappy"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Box className="text-brand size-5" />
                  <h4 className="me-auto">zstd, lz4 and snappy</h4>
                  <span className="home-tag">binx add github.com/binx-packages/zstd</span>
                </div>
                <p className="home-body mt-3">
                  The compression formats of Kafka, databases and file formats, written in BinX: Zstandard with every level and dictionaries, LZ4 frames and
                  blocks, Snappy&apos;s raw, framed and xerial forms. What they write, the reference tools and Go&apos;s libraries read, and the other way
                  round.
                </p>
                <p className="home-body mt-3">
                  Checked against facebook/zstd&apos;s golden files and hostile input, with limits on how much a frame may expand. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/zstd" className="home-link inline-flex items-center gap-1">
                    zstd <ArrowRight className="size-4" />
                  </a>
                  <a href="https://github.com/binx-packages/lz4" className="home-link inline-flex items-center gap-1">
                    lz4 <ArrowRight className="size-4" />
                  </a>
                  <a href="https://github.com/binx-packages/snappy" className="home-link inline-flex items-center gap-1">
                    snappy <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: zstdCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["brotli"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Shrink className="text-brand size-5" />
                  <h4 className="me-auto">brotli</h4>
                  <span className="home-tag">binx add github.com/binx-packages/brotli</span>
                </div>
                <p className="home-body mt-3">
                  The compression every browser reads: web pages and files come out smaller than with gzip. Whole or in pieces, from the quickest quality to the smallest, and with an older version of a file as the dictionary, so only what changed is sent.
                </p>
                <p className="home-body mt-3">
                  A few bytes from a stranger can hold gigabytes, so there is a limit from the start. What it writes and reads was compared with the libraries of Google, Go and Rust, also on hundreds of thousands of damaged pieces. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/brotli" className="home-link inline-flex items-center gap-1">
                    brotli <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: brotliCode }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "text",
                title: "Text and languages",
                text: "Search it, compare it, and write it the way people do.",
                cards: [
                  {
                    names: ["text"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Globe className="text-brand size-5" />
                  <h4 className="me-auto">text</h4>
                  <span className="home-tag">binx add github.com/binx-packages/text</span>
                </div>
                <p className="home-body mt-3">
                  Unicode text, written in BinX, from Unicode 18 and CLDR 49: the four normalization forms, case folding with Turkish and Lithuanian rules,
                  accents removed for search so &ldquo;Montréal&rdquo; finds &ldquo;Montreal&rdquo;, and graphemes, words and sentences split as Unicode says.
                </p>
                <p className="home-body mt-3">
                  Languages too: BCP 47 tags, the best language for an Accept-Language header (fr-CA gets fr), numbers and money as each locale writes them
                  (&ldquo;1 234,56 $&rdquo; in Quebec), and plurals. Passes every one of Unicode&apos;s and CLDR&apos;s test files; every line covered.
                </p>
                <a href="https://github.com/binx-packages/text" className="home-link mt-5 inline-flex items-center gap-1">
                  The text package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: textCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["regex"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Regex className="text-brand size-5" />
                  <h4 className="me-auto">regex</h4>
                  <span className="home-tag">binx add github.com/binx-packages/regex</span>
                </div>
                <p className="home-body mt-3">
                  Regular expressions, written in BinX: RE2&apos;s full syntax, Unicode included, named groups, replacing and splitting, on text or bytes. The search time grows only with the text, never exponentially, so patterns and text from users are safe to run.
                </p>
                <p className="home-body mt-3">
                  Gives Go&apos;s answers: more than 120,000 cases are compared, match by match and group by group, with Go&apos;s regexp. A bad pattern fails with a message saying what&apos;s wrong and where; every line covered.
                </p>
                <a href="https://github.com/binx-packages/regex" className="home-link mt-5 inline-flex items-center gap-1">
                  The regex package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: regexCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["search"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Highlighter className="text-brand size-5" />
                  <h4 className="me-auto">search</h4>
                  <span className="home-tag">binx add github.com/binx-packages/search</span>
                </div>
                <p className="home-body mt-3">
                  Finds one word or thousands of them in a single pass over the text. Then it replaces them, splits on them, hides them or marks them for a results page. Also on streams and on files too big for memory.
                </p>
                <p className="home-body mt-3">
                  5,000 words are found in 10 MB of text in 20 milliseconds, and no text, however nasty, makes it slow. Replacing never cuts an é in half. The answers are checked against other libraries on thousands of random texts. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/search" className="home-link inline-flex items-center gap-1">
                    search <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: searchCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["parse"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Package className="text-brand size-5" />
                  <h4 className="me-auto">parse</h4>
                  <span className="home-tag">binx add github.com/binx-packages/parse</span>
                </div>
                <p className="home-body mt-3">
                  Reads text and bytes that have a shape: a price, a calculation, a config file, a binary header. Say what it looks like, and get your own type filled in.
                </p>
                <p className="home-body mt-3">
                  When something doesn&apos;t fit, the message shows the place and what was expected. A text from a stranger can&apos;t crash it or keep it busy. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/parse" className="home-link inline-flex items-center gap-1">
                    parse <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: parseCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["markdown"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileText className="text-brand size-5" />
                  <h4 className="me-auto">markdown</h4>
                  <span className="home-tag">binx add github.com/binx-packages/markdown</span>
                </div>
                <p className="home-body mt-3">
                  Markdown into HTML that is safe in a page: a visitor&apos;s script comes out as text. Or into a tree, to change its links, collect its images and write it back.
                </p>
                <p className="home-body mt-3">
                  It passes all 652 examples of the CommonMark specification and all 672 of GitHub&apos;s, and you can add marks of your own. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/markdown" className="home-link inline-flex items-center gap-1">
                    markdown <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: markdownCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["diff"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <FileDiff className="text-brand size-5" />
                  <h4 className="me-auto">diff</h4>
                  <span className="home-tag">binx add github.com/binx-packages/diff</span>
                </div>
                <p className="home-body mt-3">
                  What changed between two texts, two lists or two values: as a patch, side by side, or as HTML. It applies patches too, and merges two versions of a text.
                </p>
                <p className="home-body mt-3">
                  Git takes its patches, and it takes git&apos;s. <code>closest</code> finds the word that a visitor meant. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/diff" className="home-link inline-flex items-center gap-1">
                    diff <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: diffCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["inflect"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <CaseSensitive className="text-brand size-5" />
                  <h4 className="me-auto">inflect</h4>
                  <span className="home-tag">binx add github.com/binx-packages/inflect</span>
                </div>
                <p className="home-body mt-3">
                  Words in the shape you need: plurals and singulars in 16 languages, snake_case and its cousins, a type&apos;s table, slugs, and slugs nobody has yet.
                </p>
                <p className="home-body mt-3">
                  Tested on 4,699 nouns, and on 1,500 names against Rust&apos;s heck. You can add your own words, or a whole language. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/inflect" className="home-link inline-flex items-center gap-1">
                    inflect <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: inflectCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["humanize"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Languages className="text-brand size-5" />
                  <h4 className="me-auto">humanize</h4>
                  <span className="home-tag">binx add github.com/binx-packages/humanize</span>
                </div>
                <p className="home-body mt-3">
                  Values the way people say them: sizes, times, numbers, money and lists, in 6 languages and 16 regions. It reads sizes, lengths of time and numbers back too.
                </p>
                <p className="home-body mt-3">
                  Whole numbers and Decimals are written exactly, never through a float. Compared with ICU, go-humanize and Carbon on values taken at random. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/humanize" className="home-link inline-flex items-center gap-1">
                    humanize <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: humanizeCode }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "science",
                title: "Numbers, images and maps",
                text: "Calculate, draw, and know where things are.",
                cards: [
                  {
                    names: ["bignum"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Calculator className="text-brand size-5" />
                  <h4 className="me-auto">bignum</h4>
                  <span className="home-tag">binx add github.com/binx-packages/bignum</span>
                </div>
                <p className="home-body mt-3">
                  Whole numbers of any size, exact fractions, and floats of any precision.
                </p>
                <p className="home-body mt-3">
                  Two numbers of 100,000 digits multiply in under a millisecond. Checked against Python and Go on every run of its tests. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/bignum" className="home-link inline-flex items-center gap-1">
                    bignum <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: bignumCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["matrix"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Grid3x3 className="text-brand size-5" />
                  <h4 className="me-auto">matrix</h4>
                  <span className="home-tag">binx add github.com/binx-packages/matrix</span>
                </div>
                <p className="home-body mt-3">
                  Tables of numbers that you calculate with as a whole: add them, multiply them, find the prices behind a few totals, or what goes together in your data. For statistics, pictures, sound, games and machine learning.
                </p>
                <p className="home-body mt-3">
                  Big products use several cores by themselves, and huge tables that are mostly empty keep only what is there. 502 answers were compared with those of Go&apos;s and Rust&apos;s libraries. The README begins with what a matrix is. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/matrix" className="home-link inline-flex items-center gap-1">
                    matrix <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: matrixCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["graph"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Waypoints className="text-brand size-5" />
                  <h4 className="me-auto">graph</h4>
                  <span className="home-tag">binx add github.com/binx-packages/graph</span>
                </div>
                <p className="home-body mt-3">
                  Things and the links between them: roads, jobs that wait for other jobs, who knows whom.
                </p>
                <p className="home-body mt-3">
                  The shortest way, the order to do things in, groups, flows and who matters most, with your own names. Checked against networkx with thousands of random graphs, and faster than the Go libraries in every line we measured. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/graph" className="home-link inline-flex items-center gap-1">
                    graph <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: graphCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["geo"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <MapPin className="text-brand size-5" />
                  <h4 className="me-auto">geo</h4>
                  <span className="home-tag">binx add github.com/binx-packages/geo</span>
                </div>
                <p className="home-body mt-3">
                  Places on the Earth: how far, in which direction, inside which area, and what is near.
                </p>
                <p className="home-body mt-3">
                  Distances as exact as those of surveyors. It joins and cuts areas, follows a route, and reads and writes GeoJSON, WKT, map tiles and the columns of PostGIS and MySQL. Shapes from strangers have limits. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/geo" className="home-link inline-flex items-center gap-1">
                    geo <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: geoCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["tzgeo"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Globe className="text-brand size-5" />
                  <h4 className="me-auto">tzgeo</h4>
                  <span className="home-tag">binx add github.com/binx-packages/tzgeo</span>
                </div>
                <p className="home-body mt-3">
                  The time zone of any place on Earth, from its latitude and longitude, seas included. No network and no file to ship: the borders are part of your program.
                </p>
                <p className="home-body mt-3">
                  Of 1.8 million random places at least 50 metres from a border, none was wrong. The borders come from OpenStreetMap: © OpenStreetMap contributors, under the ODbL.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/tzgeo" className="home-link inline-flex items-center gap-1">
                    tzgeo <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: tzgeoCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["pdf"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Receipt className="text-brand size-5" />
                  <h4 className="me-auto">pdf</h4>
                  <span className="home-tag">binx add github.com/binx-packages/pdf</span>
                </div>
                <p className="home-body mt-3">
                  Makes PDF files: invoices, reports, tickets, menus. Paragraphs, columns, and tables that go on over pages with their headings again, in any font,
                  with drawings, photos and your logo in SVG.
                </p>
                <p className="home-body mt-3">
                  An invoice takes 0.12 milliseconds, and a table of 1,000 pages a quarter of a second and 12 MB of memory. Also for archives (PDF/A), and tagged for
                  people who listen to it.
                </p>
                <p className="home-body mt-3">
                  A name typed by a stranger can only ever be text. Links have to be ordinary ones, there are no scripts at all, and passwords use AES-256.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/pdf" className="home-link inline-flex items-center gap-1">
                    The pdf package <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: pdfCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["image"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ImageIcon className="text-brand size-5" />
                  <h4 className="me-auto">image</h4>
                  <span className="home-tag">binx add github.com/binx-packages/image</span>
                </div>
                <p className="home-body mt-3">
                  Reads PNG, JPEG, GIF and WebP, animations included; resizes, crops, rotates and draws; writes PNG and JPEG. Photos come out turned the way the camera was held.
                </p>
                <p className="home-body mt-3">
                  Damaged and hostile files give an error, never a crash, and a tiny file that claims to be a huge picture is refused before it&apos;s unpacked. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/image" className="home-link inline-flex items-center gap-1">
                    image <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: imageCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["qr"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <QrCode className="text-brand size-5" />
                  <h4 className="me-auto">qr</h4>
                  <span className="home-tag">binx add github.com/binx-packages/qr</span>
                </div>
                <p className="home-body mt-3">
                  QR codes for a page, a poster or a terminal.
                </p>
                <p className="home-body mt-3">
                  SVG, PNG and EPS, with your colors and a logo that can&apos;t hide too much. A link takes 11 microseconds, 7 times faster than in Rust. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/qr" className="home-link inline-flex items-center gap-1">
                    qr <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: qrCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["bio"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Dna className="text-brand size-5" />
                  <h4 className="me-auto">bio</h4>
                  <span className="home-tag">binx add github.com/binx-packages/bio</span>
                </div>
                <p className="home-body mt-3">
                  DNA sequencing files and the basics around them: FASTQ and FASTA readers (plain or gzip, one read at a time so memory stays flat), reverse
                  complement, GC content, Phred qualities and 2-bit k-mer codes. Every malformed file is an error that names the read and what was wrong.
                </p>
                <p className="home-body mt-3">
                  Statistics over one million reads (318 MB), in a checked BinX build: level with Rust&apos;s noodles library, 6% faster than Rust&apos;s
                  standard library and within 5% of C, in the same 35 MB of memory.
                </p>
                <Link href="/science" className="home-link mt-5 inline-flex items-center gap-1">
                  BinX for science <ArrowRight className="size-4" />
                </Link>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: bioCode }} />
            </article>
                    ),
                  },
                ],
              },
              {
                id: "tools",
                title: "Tools and operations",
                text: "Programs for the terminal, and knowing how they do once they run.",
                cards: [
                  {
                    names: ["azure"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <CloudSun className="text-brand size-5" />
                  <h4 className="me-auto">azure</h4>
                  <span className="home-tag">binx add github.com/binx-packages/azure</span>
                </div>
                <p className="home-body mt-3">
                  Azure&apos;s files, queues and passwords. It finds the credentials where Azure&apos;s own tools do, keeps them fresh, and tries again when that is safe.
                </p>
                <p className="home-body mt-3">
                  Large files go up in pieces, and a signed address opens one file for an hour. It was written from Microsoft&apos;s documentation and is tested against pretend servers, not yet with a real account. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/azure" className="home-link inline-flex items-center gap-1">
                    azure <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: azureCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["gcp"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <CloudCog className="text-brand size-5" />
                  <h4 className="me-auto">gcp</h4>
                  <span className="home-tag">binx add github.com/binx-packages/gcp</span>
                </div>
                <p className="home-body mt-3">
                  Call Google Cloud&apos;s services. It finds the credentials where Google&apos;s own tools do, keeps them fresh, tries again when that is safe, and reads long lists page by page.
                </p>
                <p className="home-body mt-3">
                  Large files go up in pieces and continue after a cut. It was written from Google&apos;s documentation and is tested against pretend servers, not yet with a real account. Every line covered by tests.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/gcp" className="home-link inline-flex items-center gap-1">
                    gcp <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: gcpCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["kubernetes"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ShipWheel className="text-brand size-5" />
                  <h4 className="me-auto">kubernetes</h4>
                  <span className="home-tag">binx add github.com/binx-packages/kubernetes</span>
                </div>
                <p className="home-body mt-3">
                  Talk to a Kubernetes cluster: read and change what is in it, follow what happens, run a command in a pod, and write controllers that keep things as they should be.
                </p>
                <p className="home-body mt-3">
                  It comes with the 337 types of Kubernetes 1.38, and with a pretend cluster for your tests. It hasn&apos;t been tried against a real cluster yet: start with one that may break.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/kubernetes" className="home-link inline-flex items-center gap-1">
                    kubernetes <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: kubernetesCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["docker"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Container className="text-brand size-5" />
                  <h4 className="me-auto">docker</h4>
                  <span className="home-tag">binx add github.com/binx-packages/docker</span>
                </div>
                <p className="home-body mt-3">
                  Start containers, talk with them, and take them away. Run one program and get what it wrote, or have a real database for as long as a test
                  needs it. No <code>docker</code> command involved.
                </p>
                <p className="home-body mt-3">
                  Images, builds, networks, volumes and live logs too, and a pretend engine for your tests. Ports are open for your computer only, unless you
                  say otherwise. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/docker" className="home-link inline-flex items-center gap-1">
                    docker <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: dockerCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["ssh"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <PlugZap className="text-brand size-5" />
                  <h4 className="me-auto">ssh</h4>
                  <span className="home-tag">binx add github.com/binx-packages/ssh</span>
                </div>
                <p className="home-body mt-3">
                  Work on other computers over SSH: run programs there, move files and whole folders, and reach what only that computer can reach. The server&apos;s
                  key is always checked before anything is sent.
                </p>
                <p className="home-body mt-3">
                  Write SSH servers of your own too, with the rules for who may come in and what they may do. Tested against OpenSSH in both directions, every line
                  covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/ssh" className="home-link inline-flex items-center gap-1">
                    ssh <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: sshCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["proptest"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Dices className="text-brand size-5" />
                  <h4 className="me-auto">proptest</h4>
                  <span className="home-tag">binx add github.com/binx-packages/proptest</span>
                </div>
                <p className="home-body mt-3">
                  Tests that make their own inputs. Say what is always true, and it tries hundreds of values that nobody thinks of. When one breaks the rule, it
                  shows you the smallest one that does.
                </p>
                <p className="home-body mt-3">
                  That input is kept in a file and tried first from then on. On its first day it found a mistake in two of our own packages. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/proptest" className="home-link inline-flex items-center gap-1">
                    proptest <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: proptestCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["cli"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <SquareTerminal className="text-brand size-5" />
                  <h4 className="me-auto">cli</h4>
                  <span className="home-tag">binx add github.com/binx-packages/cli</span>
                </div>
                <p className="home-body mt-3">
                  Command-line programs: write a type, and get its options, its help, clear errors, completion with the Tab key and a man page.
                </p>
                <p className="home-body mt-3">
                  A misspelled option gets the right one back: <code>did you mean --limit?</code> Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/cli" className="home-link inline-flex items-center gap-1">
                    cli <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: cliCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["terminal"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Palette className="text-brand size-5" />
                  <h4 className="me-auto">terminal</h4>
                  <span className="home-tag">binx add github.com/binx-packages/terminal</span>
                </div>
                <p className="home-body mt-3">
                  Colors, tables, progress bars and questions. Menus with a search, forms with a way back, and tables that grow while they show.
                </p>
                <p className="home-body mt-3">
                  Tested in real terminals, with real keys. Text from a visitor can&apos;t send codes to your screen. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/terminal" className="home-link inline-flex items-center gap-1">
                    terminal <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: terminalCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["log"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ScrollText className="text-brand size-5" />
                  <h4 className="me-auto">log</h4>
                  <span className="home-tag">binx add github.com/binx-packages/log</span>
                </div>
                <p className="home-body mt-3">
                  The log of a program: levels, values on a line, a new file each day, old files packed and removed. For people, as JSON or as logfmt.
                </p>
                <p className="home-body mt-3">
                  Passwords and keys are hidden by themselves, a visitor&apos;s text can&apos;t fake a line, and a full disk doesn&apos;t stop the program. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/log" className="home-link inline-flex items-center gap-1">
                    log <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: logCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["observe"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Activity className="text-brand size-5" />
                  <h4 className="me-auto">observe</h4>
                  <span className="home-tag">binx add github.com/binx-packages/observe</span>
                </div>
                <p className="home-body mt-3">
                  Prometheus metrics, and OpenTelemetry traces, metrics and logs, written in BinX. Every request gets a span joined to the caller&apos;s trace
                  (W3C <code className="font-mono">traceparent</code>) and request metrics by route, and the trace follows the request into every process it
                  starts, with no parameter to pass along. Log lines written in a span carry its trace, and metrics reach backends that don&apos;t scrape
                  (cumulative or delta).
                </p>
                <p className="home-body mt-3">
                  The program&apos;s own health comes from the scheduler: processes alive, started, crashed and waiting for a turn. A collector that&apos;s down
                  never slows the program: spans, metrics and log records are retried, then dropped and counted. Every line covered, tested under a failing
                  network, then against a real OpenTelemetry Collector and Prometheus&apos;s <code className="font-mono">promtool</code>.
                </p>
                <a href="https://github.com/binx-packages/observe" className="home-link mt-5 inline-flex items-center gap-1">
                  The observe package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: observeCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["cluster"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Network className="text-brand size-5" />
                  <h4 className="me-auto">cluster</h4>
                  <span className="home-tag">binx add github.com/binx-packages/cluster</span>
                </div>
                <p className="home-body mt-3">
                  Several servers that work as one team, with nothing else to install: a job that runs on one server at a time, locks, and data that every server
                  has. With three servers, one can die and the others go on.
                </p>
                <p className="home-body mt-3">
                  A change counts once most of the servers have it on disk. Servers join and leave while the team works, and everything between them is
                  encrypted. It&apos;s new: tested with simulated machines that crash, lose each other and have wrong clocks, not yet by years of use.
                </p>
                <a href="https://github.com/binx-packages/cluster" className="home-link mt-5 inline-flex items-center gap-1">
                  The cluster package <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: clusterCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["uuid"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Fingerprint className="text-brand size-5" />
                  <h4 className="me-auto">uuid</h4>
                  <span className="home-tag">binx add github.com/binx-packages/uuid</span>
                </div>
                <p className="home-body mt-3">
                  Identifiers any computer can make without asking a database: every version of UUID, and ULID, KSUID, XID and Nano ID.
                </p>
                <p className="home-body mt-3">
                  Version 7 sorts by the moment it was made, which keeps a table&apos;s index quick. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/uuid" className="home-link inline-flex items-center gap-1">
                    uuid <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: uuidCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["semver"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Tags className="text-brand size-5" />
                  <h4 className="me-auto">semver</h4>
                  <span className="home-tag">binx add github.com/binx-packages/semver</span>
                </div>
                <p className="home-body mt-3">
                  Versions: which one is newer, what comes next, and which ones a rule like <code>^1.4</code> lets in, with the reason when it doesn&apos;t.
                </p>
                <p className="home-body mt-3">
                  The same answers as npm, Cargo and Composer in 35,000 random cases. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/semver" className="home-link inline-flex items-center gap-1">
                    semver <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: semverCode }} />
            </article>
                    ),
                  },
                  {
                    names: ["collections"],
                    card: (
            <article className="home-pkg" data-reveal="">
              <div className="home-pkg-text">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <ArrowDownAZ className="text-brand size-5" />
                  <h4 className="me-auto">collections</h4>
                  <span className="home-tag">binx add github.com/binx-packages/collections</span>
                </div>
                <p className="home-body mt-3">
                  Thirteen ways to keep things: maps and sets always in order, queues, heaps, sets of bits, trees of texts. They work like BinX&apos;s own List and Map, and go in the fields of your types.
                </p>
                <p className="home-body mt-3">
                  One change costs the same few steps among a thousand entries or a million, and a test keeps it so. Every line covered.
                </p>
                <div className="mt-4 flex flex-wrap gap-4">
                  <a href="https://github.com/binx-packages/collections" className="home-link inline-flex items-center gap-1">
                    collections <ArrowRight className="size-4" />
                  </a>
                </div>
              </div>
              <div className="home-pkg-code" dangerouslySetInnerHTML={{ __html: collectionsCode }} />
            </article>
                    ),
                  },
                ],
              },
            ]}
          />
        </div>
      </section>

      {/* ==================================================== community packages */}
      <section className="home-section" aria-labelledby="community-packages">
        <div className="home-wrap home-split">
          <div data-reveal="">
            <h2 id="community-packages" className="home-title home-title-left">
              {stop("Or bring any package.")}
            </h2>
            <p className="home-sub home-sub-left">
              Packages come straight from GitHub, GitLab or your own git server: no package server in between. <code>binx.json</code> lists them, and{" "}
              <code>binx.lock</code> pins the exact commit and a SHA-256 checksum of each, so every build gets the same code.
            </p>
            <p className="home-body mt-6">
              Versions are git tags. When two packages need the same one, BinX uses the highest version either asked for, never a newer one nobody tested.
            </p>
            <p className="home-body">
              <strong>Safer by design:</strong> packages can&apos;t declare their own system calls, so a package can only reach your computer through the
              standard library&apos;s checked doors. A tag moved upstream or a changed download stops the build.
            </p>
          </div>
          <div className="grid gap-5" data-reveal="">
            <Terminal exchanges={ADDING} label="Adding a package" title="Terminal" />
            <figure className="home-window" aria-label="The package commands">
              <figcaption className="home-window-bar">
                <span className="home-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Every package command</span>
              </figcaption>
              <div className="home-code" dangerouslySetInnerHTML={{ __html: addCmd }} />
            </figure>
          </div>
        </div>
        <div className="home-wrap">
          <Banner
            title="How packages work"
            text="Versions, the lock file, signed packages, what a package may reach, and making one of your own. A searchable index of community packages will be listed here."
            href="/docs/packages"
            action="Read the guide"
          />
        </div>
      </section>
    </main>
  );
}
