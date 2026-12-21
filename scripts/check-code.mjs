// Compiles every BinX sample on the home page with the real compiler, so a
// sample that stops compiling can never ship.
//
//   npm run check:code             (needs `binx` on PATH, or BINX=/path/to/binx)
//
// Samples are written in src/app/page.tsx (and the home components) as
// bx`...` template literals. Each one is type-checked with `binx check`;
// a complete program (one with `fn main`) is also built with `binx build`.
// Exit code 1 when one fails, with the compiler's message.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const binx = process.env.BINX || "binx";

const files = [path.join(root, "src/app/page.tsx")];
const home = path.join(root, "src/components/home");
for (const f of readdirSync(home)) if (/\.tsx?$/.test(f)) files.push(path.join(home, f));

// `= bx\`...\`` (or as an argument): a template literal holds no backtick,
// and these samples use no ${}. A bx`` named in a comment isn't a sample.
const samples = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(/[=(,]\s*bx`([^`]*)`/g)) {
    if (m[1].includes("${")) {
      console.error(`${path.relative(root, file)}: a bx\`\` sample can't use \${...}`);
      process.exit(1);
    }
    const line = text.slice(0, m.index + m[0].indexOf("bx`")).split("\n").length;
    samples.push({ where: `${path.relative(root, file)}:${line}`, code: m[1] });
  }
}

if (samples.length === 0) {
  console.error("check-code: no bx`...` samples found; did the page change how it writes them?");
  process.exit(1);
}

const dir = mkdtempSync(path.join(tmpdir(), "binx-site-code-"));
let failed = 0;
try {
  samples.forEach((s, i) => {
    const file = path.join(dir, `sample${i}.bx`);
    writeFileSync(file, s.code + "\n");
    const steps = [["check", file]];
    if (/^fn main\(/m.test(s.code)) steps.push(["build", file, "-o", path.join(dir, `sample${i}`)]);
    for (const args of steps) {
      try {
        execFileSync(binx, args, { cwd: dir, stdio: "pipe" });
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
