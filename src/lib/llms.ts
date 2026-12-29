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

> BinX is a compiled programming language (.bx files) with curly braces, no semicolons, no null, no exceptions, and lightweight processes that share nothing. It compiles to one native executable. This file is for AI assistants: read it before writing BinX. The rules below are the ones code written from habit (PHP, JavaScript, Go, Rust, Python) gets wrong; follow them and the code compiles on the first try.

Everything in one file: ${origin}/llms-full.txt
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
`;
}

export function llmsFull(origin: string): string {
  const docs = DOCS.map((d) => `\n\n---\n\n<!-- ${origin}/docs/${d.slug} -->\n\n${read(d.file).trim()}`).join("");
  return `${llms(origin)}\n\n# The documentation, in full${docs}\n`;
}
