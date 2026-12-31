// Compiles every BinX sample on the site's pages with the real compiler, so
// a sample that stops compiling can never ship.
//
//   npm run check:code             (needs `binx` on PATH, or BINX=/path/to/binx)
//
// Samples are written in the pages under src/app (and src/components/home) as
// bx`...` template literals. Each one is type-checked with `binx check`;
// a complete program (one with `fn main`) is also built with `binx build`.
// The complete programs of the package cards, highlight(`...`), are too.
// Exit code 1 when one fails, with the compiler's message.
//
// Packages: a sample that imports a module outside the standard library
// gets a binx.json with the newest version of that package, exactly what
// the page's `binx add` lines bring (so it needs the network, as `binx add`
// does). BINX_PACKAGES=/path/to/folders uses local checkouts instead
// (/path/to/folders/<name>), offline. A sample importing `<name>_pb` gets
// its .proto from the page's proto`...` literal, through `binx protoc`, and one
// importing `<name>_thrift` its .thrift from a literal that begins with
// `// <name>.thrift`, through the package thrift.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const binx = process.env.BINX || "binx";

// Every page under src/app, and the shared page pieces in src/components/home.
const files = [];
for (const dir of ["src/app", "src/components/home"]) {
  for (const f of readdirSync(path.join(root, dir), { recursive: true })) if (/\.tsx?$/.test(f)) files.push(path.join(root, dir, f));
}

// `= bx\`...\`` (or as an argument): a template literal holds no backtick,
// and these samples use no ${}. A bx`` named in a comment isn't a sample.
const STD = new Set(["base64", "command", "crypto", "env", "fs", "gzip", "http", "json", "math", "net", "os", "process", "sim", "sqlite", "testing", "time", "tls", "io", "shared", "traps", "url", "websocket"]);

// The newest version of each package (npm run packages).
const listed = JSON.parse(readFileSync(path.join(root, "data", "packages.json"), "utf8"));
const newest = Object.fromEntries((Array.isArray(listed) ? listed : listed.packages).map((p) => [p.name.replaceAll("-", "_"), p.version?.replace(/^v/, "")]));

const samples = [];
const protos = [];
const thrifts = {}; // shop -> the text of shop.thrift

// What tools/generate.bx of the package thrift does, for one file.
const GENERATE = `import fs
import thrift

fn main() -> ! {
  let _ = thrift.generate(thrift.Wanted(["NAME.thrift"]), fn(path) => fs.read(path), fn(path, text) => fs.write(path, text))
}
`;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(/[=(,:]\s*bx`([^`]*)`/g)) {
    if (m[1].includes("${")) {
      console.error(`${path.relative(root, file)}: a bx\`\` sample can't use \${...}`);
      process.exit(1);
    }
    const line = text.slice(0, m.index + m[0].indexOf("bx`")).split("\n").length;
    samples.push({ where: `${path.relative(root, file)}:${line}`, code: m[1] });
  }
  // The package cards: highlight(`...`), where only a whole program can be
  // checked (others show a part, or another language).
  for (const m of text.matchAll(/highlight\(\s*`((?:\\[^]|[^`\\])*)`/g)) {
    if (m[1].includes("${") && !m[1].includes("\\${")) continue;
    const code = new Function(`return \`${m[1]}\`;`)();
    if (!/^import \w+|^fn /m.test(code) || !/^fn main\(/m.test(code)) continue;
    // A part shown beside a program: its types or messages are elsewhere.
    if (/^\/\/ Elsewhere|^fn charge\(order: Order\)/m.test(code)) continue;
    if (code.includes(", send_receipt)") && !code.includes("fn send_receipt")) continue;
    samples.push({ where: `${path.relative(root, file)}:${text.slice(0, m.index).split("\n").length}`, code });
  }
  for (const m of text.matchAll(/[=(,:]\s*proto`([^`]*)`/g)) protos.push(m[1]);
  for (const m of text.matchAll(/`(\/\/ (\w+)\.thrift\n[^`]*)`/g)) thrifts[m[2]] = m[1];
}

// The binx.json a sample needs: one dependency per package it imports.
function project(code) {
  const deps = {};
  const pb = [];
  const made = []; // from .thrift files
  for (const [, name] of code.matchAll(/^import (\w+)/gm)) {
    if (STD.has(name)) continue;
    if (name.endsWith("_pb")) {
      pb.push(name);
      deps.protobuf = true;
    } else if (name.endsWith("_thrift")) {
      made.push(name.replace(/_thrift$/, ""));
      deps.thrift = true;
    } else {
      deps[name] = true;
    }
  }
  const from = (n) => `github.com/binx-packages/${n.replaceAll("_", "-")}`;
  // The newest version, as `binx add` takes it: packages ask for versions of one
  // another, and `main` of one doesn't go with 0.1.0 of the same.
  const dependencies = Object.fromEntries(Object.keys(deps).map((n) => [n, `${from(n)}@${newest[n] ?? "main"}`]));
  // The local checkouts instead, for the packages these ones use too.
  const local = process.env.BINX_PACKAGES;
  const replace = {};
  if (local && Object.keys(deps).length) {
    for (const f of readdirSync(local)) {
      if (existsSync(path.join(local, f, "binx.json")) && existsSync(path.join(local, f, `${f.replaceAll("-", "_")}.bx`))) replace[from(f)] = path.resolve(local, f);
    }
  }
  return { dependencies, replace, pb, made };
}

if (samples.length === 0) {
  console.error("check-code: no bx`...` samples found; did the page change how it writes them?");
  process.exit(1);
}

const dir = mkdtempSync(path.join(tmpdir(), "binx-site-code-"));
let failed = 0;
try {
  samples.forEach((s, i) => {
    const here = path.join(dir, `sample${i}`);
    mkdirSync(here);
    const file = path.join(here, "main.bx");
    writeFileSync(file, s.code + "\n");
    const { dependencies, replace, pb, made } = project(s.code);
    const steps = [];
    if (Object.keys(dependencies).length) {
      writeFileSync(path.join(here, "binx.json"), JSON.stringify({ name: "sample", dependencies, replace }, null, 2));
    }
    for (const mod of pb) {
      if (protos.length !== 1) {
        failed++;
        console.error(`✗ ${s.where}: imports ${mod}, so the page needs exactly one proto\`...\` (it has ${protos.length})\n`);
        return;
      }
      const name = `${mod.replace(/_pb$/, "")}.proto`;
      writeFileSync(path.join(here, name), protos[0] + "\n");
      steps.push(["protoc", name, "-o", "."]);
    }
    // What the packages may reach (the network, files...): `binx add` asks,
    // and writes it in binx.json; here everything they use is allowed.
    if (Object.keys(dependencies).length) steps.push(["allow"]);
    for (const name of made) {
      if (!thrifts[name]) {
        failed++;
        console.error(`✗ ${s.where}: imports ${name}_thrift, so the page needs a literal that begins with "// ${name}.thrift"\n`);
        return;
      }
      writeFileSync(path.join(here, `${name}.thrift`), thrifts[name] + "\n");
      writeFileSync(path.join(here, "generate.bx"), GENERATE.replace("NAME", name));
      steps.push(["run", "generate.bx"]);
    }
    steps.push(["check", file]);
    if (/^fn main\(/m.test(s.code) && !/^\s*dump\(/m.test(s.code)) steps.push(["build", file, "-o", path.join(here, "program")]);
    for (const args of steps) {
      try {
        execFileSync(binx, args, { cwd: here, stdio: "pipe" });
      } catch (e) {
        failed++;
        const out = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim() || e.message;
        console.error(`✗ ${s.where} (binx ${args[0]})\n${out.replaceAll(file, s.where)}\n`);
        return;
      }
    }
    console.log(`✓ ${s.where} (${steps.map((a) => a[0]).join(" + ")})`);
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failed) {
  console.error(`${failed} of ${samples.length} samples don't compile.`);
  process.exit(1);
}
console.log(`All ${samples.length} BinX samples compile.`);
