// Writes data/packages.json, for /llms-packages.txt (every official package in
// short) and /llms-packages/NAME.txt (all that one offers), so that an AI
// assistant, or a person, knows what exists and never has to guess a
// function's name. Run it when a package has a new version: npm run packages
//
// It reads the packages checked out next to this repository, at their newest
// version: that's what `binx add` gives. Without them, the committed copy stays.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const site = path.join(import.meta.dirname, "..");
const home = path.join(site, "..");

const git = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });

const newest = (dir) => {
  try {
    if (!git(dir, "remote", "get-url", "origin").includes("binx-packages/")) return "";
    return git(dir, "tag", "--list", "v*", "--sort=-v:refname").split("\n")[0];
  } catch {
    return "";
  }
};

// "A cache of its own (0: any size). It..." gives the first sentence.
function firstSentence(text) {
  const one = (text.match(/^.+?[.](?=\s|$)/)?.[0] ?? text).replace(/[:\s]+$/, "").trim();
  return one.length > 200 ? `${one.slice(0, 200).replace(/\s\S*$/, "")}...` : one;
}

// The types, enums, interfaces and functions of one file: { name: { kind, text, members } }.
function read(source) {
  const all = new Map();
  let inside = null;
  let comment = false;
  let said = [];
  const lines = source.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const text = line.trim();
    if (comment || text.startsWith("/*")) {
      comment = !text.includes("*/");
      said = [];
      continue;
    }
    if (text.startsWith("//")) {
      said.push(text.replace(/^\/+ ?/, ""));
      continue;
    }
    const depth = line.length - line.trimStart().length;
    if (depth === 0 && text === "}") inside = null;
    if (text === "" || depth > 2 || (depth === 2 && !inside) || /^[@#})]/.test(text)) {
      if (!/^[@#]/.test(text)) said = [];
      continue;
    }
    const about = firstSentence(said.join(" "));
    said = [];
    const hidden = text.startsWith("private ");
    const fn = text.match(/^(?:private )?(?:var )?fn /);
    if (fn) {
      let head = text;
      while (!head.includes("{") && i + 1 < lines.length && !(inside?.kind === "interface" && /\)|->/.test(head))) head += ` ${lines[++i].trim()}`;
      head = head.split("{")[0].trim().replace(/^var fn /, "fn ").replace(/^fn /, "");
      const name = head.match(/^\w+/)?.[0];
      if (hidden || !name) continue;
      if (inside) {
        if (!inside.hidden) inside.members.push(head.replace(/\(self(, )?/, "("));
      } else all.set(name, { kind: "fn", text: head, about, members: [] });
      continue;
    }
    const type = text.match(/^(?:private )?(type|enum|interface|extend) (?:\w+\.)?(\w+)/);
    if (depth === 0 && type) {
      const [, kind, name] = type;
      const known = all.get(name);
      const one = known ?? { kind, about, members: [], fields: [] };
      if (kind !== "extend") one.kind = kind;
      one.hidden = hidden;
      if (!hidden) all.set(name, one);
      inside = text.endsWith("}") ? null : one;
      continue;
    }
    const field = text.split(" //")[0].trim().replace(/,$/, "");
    if (inside && !hidden && !inside.hidden && inside.fields && /^\w+(:|\(| =|$)/.test(field)) inside.fields.push(field);
  }
  return all;
}

// The methods of a type that the short list shows.
const MOST = 12;

const quoted = (list) => list.map((one) => `\`${one}\``).join(", ");

// Every name in a signature or a field: "Map[String, Store]!" has Map, String and Store.
const names = (texts) => new Set(texts.join(" ").match(/\b[A-Z]\w*/g) ?? []);

function section(name, dir, tag) {
  const show = (file) => git(dir, "show", `${tag}:${file}`);
  const readme = show("README.md");
  const today = git(dir, "show", "origin/main:README.md"); // the words may be better by now
  const files = git(dir, "ls-tree", "-r", "--name-only", tag).split("\n");
  // The door is the one .bx file of the first folder: `import queue_sqs` in queue-sqs.
  const roots = files.filter((f) => /^[^/]+\.bx$/.test(f) && !f.endsWith("_test.bx"));
  const root = [`${name}.bx`, `${name.replaceAll("-", "_")}.bx`].find((f) => roots.includes(f)) ?? roots[0];
  const door = show(root);
  const as = root.replace(".bx", "");

  // What people reach: what the door declares, and what it exports.
  const own = read(door);
  const others = new Map();
  for (const f of files) {
    if (!f.endsWith(".bx") || /^(tests|examples|bench|tools|interop)\//.test(f) || f.endsWith("_test.bx") || f === root) continue;
    for (const [k, v] of read(show(f))) {
      const had = others.get(k);
      if (!had) others.set(k, v);
      else {
        had.members.push(...v.members);
        if (v.kind !== "extend") Object.assign(had, { kind: v.kind, about: v.about, fields: v.fields });
      }
    }
  }
  const offered = new Map([...own].filter(([, v]) => v.kind !== "extend"));
  for (const m of door.matchAll(/^export [\w.]+\.\{([^}]+)\}/gm)) {
    for (const n of m[1].split(",").map((s) => s.trim())) if (others.has(n)) offered.set(n, others.get(n));
  }
  for (const [k, v] of own) if (v.kind === "extend" && offered.has(k)) offered.get(k).members.push(...v.members);

  const functions = [...offered].filter(([, v]) => v.kind === "fn");

  // Of the types, those that a person meets: in what a function takes or
  // gives, in what their methods do, and in plain values. The fields of a type
  // with methods are its own business, unless they are settings.
  const plain = (v) => v.kind === "enum" || v.members.length === 0 || (v.fields ?? []).every((x) => x.includes(" = "));
  const met = new Set();
  let look = names(functions.map(([, v]) => v.text));
  while (look.size) {
    const next = [];
    for (const n of look) {
      const v = offered.get(n);
      if (!v || v.kind === "fn" || met.has(n)) continue;
      met.add(n);
      next.push(...v.members, ...(plain(v) ? (v.fields ?? []) : []));
    }
    look = names(next);
  }
  const types = [...offered].filter(([k, v]) => v.kind !== "fn" && (met.has(k) || functions.length === 0));

  const body = today.replace(/^# .*\n/, "").replace(/^\s*(\[!\[.*\n)*/, "");
  const about = body.trim().split(/\n\s*\n/)[0].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ");
  const adding = [...new Set([...readme.matchAll(/^binx (?:add|allow) .*$/gm)].map((m) => m[0].replace(/\s+#.*/, "").trim()))].slice(0, 4);
  if (!adding.some((a) => a.endsWith(`/${name}`) || a.includes(`/${name}@`))) adding.unshift(`binx add github.com/binx-packages/${name}`);
  const example = readme.match(/```(?:binx)?\n((?:(?!```)[\s\S])*?\bimport [\s\S]*?)```/)?.[1].trimEnd() ?? "";

  const start = [`## ${name}`, "", about, "", "```sh", ...adding, "```", ""];
  if (example && example.split("\n").length <= 45) start.push("```binx", example, "```", "");
  if (functions.length) start.push(...functions.map(([, v]) => `- \`${as}.${v.text}\`${v.about ? `: ${v.about}` : ""}`), "");
  const all = [];
  if (types.length) all.push("Types:", "");
  for (const [k, v] of types) {
    const parts = [];
    if (plain(v) && v.fields?.length) parts.push(`${v.kind === "enum" ? "cases" : "fields"} ${quoted(v.fields)}`);
    if (v.members.length) parts.push(`methods ${quoted([...new Set(v.members)])}`);
    all.push(`- \`${as}.${k}\`${parts.length ? `: ${parts.join("; ")}` : ""}`);
  }
  // The types a person holds after the first line (what most functions give),
  // with their methods: /llms-packages.txt shows them without opening another
  // page. A pretend one for tests isn't what the package is about.
  const given = new Map();
  for (const [, v] of functions) {
    const type = v.text.match(/-> (?:List\[)?(\w+)[^>]*$/)?.[1];
    if (type) given.set(type, (given.get(type) ?? 0) + 1);
  }
  const weight = ([k, v]) => given.get(k) * 100 + v.members.length;
  const held = types.filter(([k, v]) => given.has(k) && v.members.length && !plain(v) && !/^(Pretend|Fake|Mock)/.test(k)).sort((x, y) => weight(y) - weight(x));
  for (const [k, v] of held.slice(0, 2)) {
    const methods = [...new Set(v.members)];
    const more = methods.length > MOST ? ` and ${methods.length - MOST} more` : "";
    start.push(`Methods of \`${as}.${k}\`: ${quoted(methods.slice(0, MOST))}${more}`, "");
  }
  return { about: firstSentence(about), short: start.join("\n"), types: all.join("\n") };
}

const packages = readdirSync(home)
  .filter((d) => existsSync(path.join(home, d, "binx.json")) && existsSync(path.join(home, d, ".git")))
  .map((name) => ({ name, dir: path.join(home, name), tag: newest(path.join(home, name)) }))
  .filter((p) => p.tag);

if (packages.length < 50) {
  console.log(`packages: only ${packages.length} next to this repository, so the committed data/packages.json stays`);
} else {
  const done = packages.map((p) => ({ name: p.name, version: p.tag, ...section(p.name, p.dir, p.tag) }));
  writeFileSync(path.join(site, "data", "packages.json"), `${JSON.stringify(done, null, 1)}\n`);
  console.log(`packages: ${done.length} written to data/packages.json`);
}
