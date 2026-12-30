// /llms.txt and /llms-full.txt: what an AI assistant reads to write BinX that compiles.
// Built from the BinX skill (content/skill/binx.md) and the docs, so they never drift from them.
import { readFileSync } from "node:fs";
import path from "node:path";

import { DOCS, REPO } from "@/lib/content";

import packages from "../../data/packages.json";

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

> BinX is a compiled programming language (.bx files) with curly braces, no semicolons, no null, no exceptions, and lightweight processes that share nothing. It compiles to one native executable. This file is for AI assistants: read it before writing BinX. The rules below are the ones code written from habit (PHP, JavaScript, Go, Rust, Python) gets wrong; follow them and the code compiles on the first try.

Everything in one file: ${origin}/llms-full.txt
The official packages, with the functions of each: ${origin}/llms-packages.txt
Try code in the browser: ${origin}/playground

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

fn main() -> ! {
  let book = find(1) catch e {
    print(e.message)
    return
  }
  print("serving {book.title} on :8080")
  http.serve(8080, route)
}
\`\`\`

\`curl localhost:8080/books/1\` gives \`{"id":1,"title":"Kamouraska","city":"Montreal"}\`; \`/books/9\` gives a 404.

${skill(origin)}

# All the documentation

${index}

${packageIndex(origin)}
`;
}

const RULE =
  "**Read a package's page before you use it, and never guess a name**: none of them copies the names of another language's library. The page has its purpose, the commands that add it, an example, and every function and type that it offers, with their types. If you can't open the page, say that the names are a guess.";

// One line per official package, for /llms.txt.
function packageIndex(origin: string): string {
  const lines = packages.map((p) => `- [${p.name}](${origin}/llms-packages/${p.name}.txt): ${p.about}`);
  return `# The official packages\n\nThey aren't part of the standard library: \`binx add github.com/binx-packages/NAME\` adds one, and then \`import NAME\`. ${RULE}\n\n${lines.join("\n")}`;
}

// /llms-packages.txt: all of them, each with its example and its functions.
export function llmsPackages(origin: string): string {
  const all = packages.map((p) => `${p.short.trim()}\n\n${p.types ? `Its types and their methods: ${origin}/llms-packages/${p.name}.txt\n` : ""}`);
  return `# The official BinX packages\n\n> Every official package in short: what it's for, how to add it, an example, and its functions. How to write BinX itself: ${origin}/llms.txt\n\n${RULE}\n\n${all.join("\n")}`;
}

// /llms-packages/cache.txt: everything that one offers.
export function llmsPackage(origin: string, name: string): string | null {
  const p = packages.find((one) => one.name === name);
  if (!p) return null;
  const more = `Its README explains each one: https://github.com/binx-packages/${name}\nHow to write BinX itself: ${origin}/llms.txt`;
  return `# ${p.name}, a package for BinX (${p.version})\n\n${p.short.replace(/^## .*\n+/, "").trim()}\n\n${p.types ? `${p.types}\n\n` : ""}${more}\n`;
}

export const packageNames = packages.map((p) => p.name);

export function llmsFull(origin: string): string {
  const docs = DOCS.map((d) => `\n\n---\n\n<!-- ${origin}/docs/${d.slug} -->\n\n${read(d.file).trim()}`).join("");
  return `${llms(origin)}\n\n# The documentation, in full${docs}\n`;
}
