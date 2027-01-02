// Copies the content the site shows from the BinX repositories checked out
// next to this one (../binx, ../editors) into ./content, which is committed.
// Hosts that clone only this repository (Vercel) build from that copy.
//
// Runs before `npm run dev` and `npm run build`. Without the sibling
// folders it does nothing and the committed copy is used as it is.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const site = path.join(import.meta.dirname, "..");
// BINX_FROM=../binx-voice shows the docs of another branch's folder, to read
// them before they're merged.
const binx = process.env.BINX_FROM ? path.resolve(process.env.BINX_FROM) : path.join(site, "..", "binx");
const editors = path.join(site, "..", "editors");
const out = path.join(site, "content");

if (!existsSync(binx) || !existsSync(editors)) {
  console.log("sync-content: ../binx or ../editors not found, using the committed copy in content/");
  process.exit(0);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// The guides and the pages at the repository's root.
cpSync(path.join(binx, "docs"), path.join(out, "docs"), { recursive: true });
for (const f of ["README.md", "CHANGELOG.md", "IDEAS.md", "SECURITY.md", "CONTRIBUTING.md"]) {
  cpSync(path.join(binx, f), path.join(out, f));
}

// The version, which the playground shows. (Its binx.wasm comes from the same folder:
// sh wasm/build.sh, when there's a new one.)
const version = readFileSync(path.join(binx, "Cargo.toml"), "utf8").match(/^version = "(.+)"$/m)[1];
writeFileSync(path.join(out, "version.json"), `${JSON.stringify({ version })}\n`);

// What `curl https://binx-lang.org/install.sh | sh` runs.
cpSync(path.join(binx, "install.sh"), path.join(site, "public", "install.sh"));

// The AI skill, which /llms.txt is built from.
mkdirSync(path.join(out, "skill"), { recursive: true });
cpSync(path.join(binx, "skills", "binx", "SKILL.md"), path.join(out, "skill", "binx.md"));

// The example programs and their expected output (playground, Science page).
const keep = (p) => statSync(p).isDirectory() || /\.(bx|out)$/.test(p);
cpSync(path.join(binx, "examples"), path.join(out, "examples"), { recursive: true, filter: keep });

// The syntax highlighting grammar.
mkdirSync(path.join(out, "grammar"), { recursive: true });
cpSync(path.join(editors, "binx-grammar", "binx.tmLanguage.json"), path.join(out, "grammar", "binx.tmLanguage.json"));

const count = (d) => readdirSync(d, { recursive: true }).filter((f) => !statSync(path.join(d, f)).isDirectory()).length;
console.log(`sync-content: copied ${count(out)} files into content/`);
