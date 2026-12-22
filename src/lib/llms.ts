// /llms.txt and /llms-full.txt: what an AI assistant reads to write BinX that compiles.
// Built from the BinX skill (content/skill/binx.md) and the docs, so they never drift from them.
import { readFileSync } from "node:fs";
import path from "node:path";

import { DOCS, REPO } from "@/lib/content";

const read = (file: string) => readFileSync(path.join(REPO, file), "utf8");

// A doc's title: its first "# " heading.
const title = (md: string, fallback: string) => md.match(/^# (.+)$/m)?.[1].trim() ?? fallback;

// "references/language.md" in the skill points at the docs page of the same file.
function linkReferences(md: string, origin: string): string {
  return md.replace(/`?references\/([a-z0-9-]+)\.md`?/g, (whole, name: string) => {
    const doc = DOCS.find((d) => d.file === `docs/${name}.md`);
    return doc ? `${origin}/docs/${doc.slug}` : whole;
  });
}

// The skill without its YAML header.
function skill(origin: string): string {
  const md = read("skill/binx.md").replace(/^---\n[\s\S]*?\n---\n/, "");
  return linkReferences(md, origin)
    .replace("The complete documentation is in `references/`, one file per topic:", "The complete documentation, one page per topic:")
    .trim();
}

export function llms(origin: string): string {
  const groups = new Map<string, string[]>();
  for (const d of DOCS) {
    const line = `- [${title(read(d.file), d.slug)}](${origin}/docs/${d.slug})`;
    groups.set(d.group, [...(groups.get(d.group) ?? []), line]);
  }
  const index = [...groups].map(([group, lines]) => `## ${group}\n\n${lines.join("\n")}`).join("\n\n");

  return `# BinX

> BinX is a compiled programming language (.bx files) with PHP-like syntax, no null, no exceptions and Erlang-style processes. It compiles to one native executable. This file is for AI assistants: read it before writing BinX. The rules below are the ones code written from habit (PHP, JavaScript, Go, Rust, Python) gets wrong; follow them and the code compiles on the first try.

Everything in one file: ${origin}/llms-full.txt
Try code in the browser: ${origin}/playground

## Read this first: the mistakes AI assistants make most

1. **Type fields go one per line, with no commas:** write \`type User {\`, then \`id: Int\` and \`name: String\` each on its own line, then \`}\`. \`type User { id: Int, name: String }\` is an error.
2. **\`http.serve\` takes a handler that can't fail** (\`fn(http.Request) -> http.Response\`). Write the fallible part as \`fn show(req) -> http.Response!\` and call it as \`http.answer(show(req))\`: a \`NotFound\` becomes a 404, \`Invalid\` a 400, and so on.
3. **A program starts at \`fn main()\`, and nothing is shown unless you \`print\` it.** A function's result that isn't used is silently dropped.
4. **No \`$\`, no \`;\`, no \`null\`, no exceptions, no classes.** \`let\` can't change, \`var\` can; optionals are \`T?\` read with \`??\` or \`match\`; failures are \`T!\` values.
5. **Built-in methods are few: these are all of them.** Don't reach for others (no \`map\`, \`filter\`, \`sort\` or \`contains\` on lists: write the loop). Standard modules: ${origin}/docs/stdlib

   | Type | All of its methods |
   |---|---|
   | \`List[T]\` | \`len\`, \`push\`, \`join\` |
   | \`Map[K, V]\` | \`len\`, \`has\`, \`remove\`, \`keys\`, \`values\`; \`m[k]\` gives \`V?\` |
   | \`String\` | \`len\` (bytes), \`byte\`, \`contains\`, \`starts_with\`, \`ends_with\`, \`find\` (gives \`Int?\`), \`replace\`, \`slice\`, \`split\`, \`trim\`, \`upper\`, \`lower\`, \`to_int\`, \`to_float\`, \`to_decimal\` (each gives \`T?\`), \`to_bytes\` |
   | \`Int\` | \`to_float\`, \`to_decimal\` |
   | \`Float\` | \`abs\`, \`ceil\`, \`floor\`, \`round\`, \`trunc\`, \`sqrt\`, \`min\`, \`max\`, \`fixed\`, \`is_nan\`, \`to_int\`, \`to_decimal\` |
6. **Strings interpolate with \`"{expr}"\`;** \`"a" + 5\` and \`5.to_string()\` are errors: write \`"{n}"\`.
7. **Check before you answer:** \`binx check file.bx\` (or paste it into ${origin}/playground). Every error has a \`help:\` line saying exactly what to write.

### One complete program that compiles and runs

\`\`\`binx
/*
  books.bx: a small JSON API for a Montreal bookshop.

    binx run books.bx      then  curl localhost:8080/books/1
*/

import http

type Book {
  id: Int
  title: String
  city: String = "Montreal"
}

// A book by id, or NotFound: the web server turns that into a 404 by itself.
fn find(id: Int) -> Book! {
  if id != 1 {
    return NotFound("no book {id}")
  }
  Book(id: 1, title: "Kamouraska")
}

// A handler that can fail returns http.Response! ...
fn show(req: http.Request) -> http.Response! {
  let id = req.path.replace("/books/", "").to_int() ?? 0
  let book = find(id)                 // a failure passes up by itself
  http.json(book)
}

// ... and http.serve takes one that can't: http.answer turns a failure into its status.
fn route(req: http.Request) -> http.Response {
  if req.path.starts_with("/books/") {
    return http.answer(show(req))
  }
  http.text("not found").status(404)
}

fn main() {
  let book = find(1) catch e {
    print(e.message)
    return
  }
  print("serving {book.title} on :8080")
  http.serve(8080, route)
}
\`\`\`

\`curl localhost:8080/books/1\` gives \`{"id":1,"title":"Kamouraska","city":"Montreal"}\`; \`/books/9\` gives a 404.

## Syntax at a glance

**Keywords** (never names): and, break, continue, else, enum, extern, false, fn, for, if, import, in, let, match, none, not, or, return, spawn, true, type, var, while.
**Words with a meaning in context:** self, private, some, ok, err, catch. **Built-in functions:** print, channel, assert, assert_eq, panic, error.
**Refused:** null and nil (BinX has no null). **Reserved for later** (can't be names): as, const, defer, impl, interface, is, macro, pub, select, trait, unsafe, where, yield. **Not in BinX, on purpose:** class, try, throw, async, await, goto, \`;\`, \`$\`, \`===\`.
**Operators:** + - * / % (integers divide whole), == != < > <= >= (numbers; strings only with == and !=), and or not, += -= *= /= %=, ++ and -- as statements (\`n++\`), ?? (default for a missing value), cond ? a : b (needs spaces around ?), 0..n (n left out), "{expr}" inside strings.
**Comments:** // and /* */. # starts an attribute like #[Sensitive]; @inline above a function is a compiler setting.
**Tests:** in a file named *_test.bx, functions named test_..., with assert_eq(a, b) and assert(cond); one that calls failing functions is \`fn test_x() -> ! { ... }\`. Run them with \`binx test\`.

Every construct in one program (it compiles and runs; each comment shows what it prints):

\`\`\`binx
/*
  tour.bx: every piece of BinX syntax in one program that compiles and runs.
*/

import json

// ================================================================ values

let TAX_RATE = 14975                       // top level: only \`let NAME = literal\`

// A type: fields one per line (no commas), defaults with \`=\`, then methods.
type Order {
  id: Int
  city: String = "Montreal"
  cents: List[Int] = []

  // A method reads \`self\`.
  fn total(self) -> Int {
    var sum = 0
    for c in self.cents {
      sum += c
    }
    sum + (sum * TAX_RATE + 50000) / 100000
  }

  // A \`var fn\` changes the value it's called on (and returns nothing).
  var fn add(self, c: Int) {
    self.cents.push(c)
  }
}

// An enum: cases may carry values. Case names are shared by the whole file.
enum Payment {
  Cash
  Card(last4: String)
}

type Receipt {
  id: Int
  total: Int
}

// ================================================================ functions

// \`match\` on an enum must cover every case; it gives a value.
fn describe(p: Payment) -> String {
  match p {
    Cash -> "cash"
    Card(last4) -> "card ending {last4}"
  }
}

// \`T?\` is a value or \`none\`; read it with \`??\` or \`match\`.
fn city_of(cities: Map[Int, String], id: Int) -> String {
  cities[id] ?? "unknown"
}

// \`T!\` is a value or a failure. Return a kind: NotFound, Invalid, Unauthorized, Forbidden, Conflict, Unavailable, Failed.
fn find(id: Int) -> Order! {
  if id <= 0 {
    return Invalid("bad id", {"id": "must be positive"})
  }
  if id > 100 {
    return NotFound("no order {id}")
  }
  Order(id: id, cents: [525, 725])
}

// Inside a function that can fail, a failing call passes its failure up by itself.
fn receipt(id: Int) -> Receipt! {
  let o = find(id)
  Receipt(id: o.id, total: o.total())
}

// A private helper: lists have only len, push and join, so loops do the rest.
private fn has(xs: List[String], x: String) -> Bool {
  for v in xs {
    if v == x {
      return true
    }
  }
  false
}

// A closure: \`fn(x) => expr\`, or a block. It copies what it uses.
fn above(xs: List[Int], min: Int) -> List[Int] {
  let keep = fn(x: Int) => x > min
  var out: List[Int] = []
  for x in xs {
    if keep(x) {
      out.push(x)
    }
  }
  out
}

// A process: runs alone, shares nothing, talks through a channel.
fn square(n: Int, out: Channel[Int]) {
  out.send(n * n)
}

// ================================================================ main

fn main() {
  // let can't change; var can.
  var o = Order(id: 1)
  o.add(1000)
  o.add(250)
  print("order {o.id} in {o.city}: {o.total()} cents")    // order 1 in Montreal: 1437 cents

  // if is an expression (it needs an else), and there is a short form.
  let size = if o.total() > 1000 { "big" } else { "small" }
  let tag = o.total() > 1000 ? "yes" : "no"
  print("{size} {tag}")                                     // big yes

  print(describe(Card(last4: "4242")))                      // card ending 4242
  print(city_of({1: "Laval"}, 2))                           // unknown

  // Handle a failure with catch; \`catch NotFound\` handles only that kind.
  let r = receipt(500) catch e {
    print("failed: {e.message}")                            // failed: no order 500
    Receipt(id: 0, total: 0)
  }
  print("receipt {r.id}")                                   // receipt 0

  // Or look at the result with match ok/err.
  match receipt(-1) {
    ok(v) -> print("total {v.total}")
    err(e) -> print("error: {e.message}")                   // error: bad id
  }

  // Loops: ranges leave out the end; for over lists and map keys; while; break and continue.
  var evens: List[Int] = []
  for i in 0..10 {
    if i % 2 == 1 {
      continue
    }
    if i > 6 {
      break
    }
    evens.push(i)
  }
  let names = ["latte", "croissant"]
  let prices: Map[String, Int] = {"latte": 525, "croissant": 725}
  for k in prices.keys() {
    if has(names, k) and not (k == "") {
      print("{k}: {prices[k] ?? 0}")
    }
  }
  var n = 3
  while n > 0 {
    n -= 1
  }
  print("{evens.len()} evens, n = {n}")                     // 4 evens, n = 0
  print(above([5, 20, 40], 10).len())                       // 2

  // spawn a process; receive gives Int? (none once the channel is closed and empty).
  let out: Channel[Int] = channel()
  spawn square(7, out)
  print(out.receive() ?? 0)                                 // 49

  // JSON from any type.
  print(json.encode(Receipt(id: 1, total: o.total())))      // {"id":1,"total":1437}
}
\`\`\`

${skill(origin)}

# All the documentation

${index}
`;
}

export function llmsFull(origin: string): string {
  const docs = DOCS.map((d) => `\n\n---\n\n<!-- ${origin}/docs/${d.slug} -->\n\n${read(d.file).trim()}`).join("");
  return `${llms(origin)}\n\n# The documentation, in full${docs}\n`;
}
