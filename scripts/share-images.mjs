// Makes the pictures that other apps show when somebody shares a link (chats, social
// networks, search): public/share/binx.png for the site, and one per blog article.
//
//   npm run share          (needs Google Chrome; CHROME=/path/to/chrome for another place)
//
// Run it when there's a new article, and commit what it makes.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const site = path.join(import.meta.dirname, "..");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const font = readFileSync(path.join(site, "src/app/fonts/PlusJakartaSans-latin.woff2")).toString("base64");
const safe = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// The cat's head, in one piece: the logo's own shape.
const head = readFileSync(path.join(site, "src/app/icon.svg"), "utf8").match(/<path d="([^"]+)" fill="#ffffff"/)[1];

// 1200 by 630: what every one of those apps asks for.
const page = ({ small, title, text }) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Jakarta; src: url(data:font/woff2;base64,${font}); font-weight: 200 800; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #0d0d0f; color: #fafafa; font-family: Jakarta; }
.words { position: absolute; left: 76px; top: 0; bottom: 0; width: 640px; display: flex; flex-direction: column; justify-content: center; }
.small { font-size: 30px; font-weight: 600; color: #a9b4ff; margin-bottom: 26px; }
h1 { font-size: ${title.length > 34 ? 66 : 82}px; line-height: 1.06; font-weight: 750; letter-spacing: -0.04em; text-wrap: balance; white-space: pre-line; }
.text { margin-top: 30px; font-size: 29px; line-height: 1.42; font-weight: 450; color: #b4b4bb; text-wrap: pretty; }
svg { position: absolute; right: 0; bottom: 0; }
</style>
<svg width="1200" height="630" viewBox="-730 0 1200 630">
  <defs><radialGradient id="glow"><stop offset="0.55" stop-color="#7c8cff" stop-opacity="0.35"/><stop offset="1" stop-color="#7c8cff" stop-opacity="0"/></radialGradient></defs>
  <circle cx="250" cy="318" r="312" fill="url(#glow)"/>
  <circle cx="250" cy="318" r="196" fill="#dfe3ff"/>
  <g transform="translate(-14 128) scale(16.5)">
    <g fill="#0d0d0f">
      <path d="${head}"/>
      <path d="M4.2 34c0-7.5 4.6-11 11.8-11s11.8 3.5 11.8 11Z"/>
    </g>
    <ellipse cx="12.4" cy="18.2" rx="1.45" ry="2.1" fill="#8e9dff"/>
    <ellipse cx="19.6" cy="18.2" rx="1.45" ry="2.1" fill="#8e9dff"/>
    <path d="M15 21.7h2l-1 1.1Z" fill="#dfe3ff"/>
  </g>
</svg>
<div class="words"><p class="small">${safe(small)}</p><h1>${safe(title)}</h1><p class="text">${safe(text)}</p></div>`;

const work = mkdtempSync(path.join(tmpdir(), "binx-share-"));
const out = path.join(site, "public", "share");
mkdirSync(path.join(out, "blog"), { recursive: true });

function make(file, words) {
  const html = path.join(work, "page.html");
  writeFileSync(html, page(words));
  const png = path.join(out, file);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${path.join(work, "chrome")}`, "--window-size=1200,630", `--screenshot=${png}`, `file://${html}`], { stdio: "ignore", timeout: 60_000 });
  console.log(`public/share/${file}: ${Math.round(statSync(png).size / 1024)} KB`);
}

// The icon that phones keep on their home screen: square, they round it themselves.
function icon() {
  const html = path.join(work, "icon.html");
  const svg = readFileSync(path.join(site, "src/app/icon.svg"), "utf8").replace(' rx="8"', "");
  writeFileSync(html, `<!doctype html><style>*{margin:0}svg{display:block;width:180px;height:180px}</style>${svg}`);
  const png = path.join(site, "src/app/apple-icon.png");
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${path.join(work, "chrome")}`, "--window-size=180,180", `--screenshot=${png}`, `file://${html}`], { stdio: "ignore", timeout: 60_000 });
}
icon();

make("binx.png", {
  small: "BinX · a new, open-source language",
  title: "Joyful to write.\nSeriously fast.",
  text: "A pleasure to write, with the power to run millions of processes in very little memory.",
});
for (const f of readdirSync(path.join(site, "blog")).filter((f) => /^\d{4}-\d\d-\d\d-.+\.md$/.test(f))) {
  const [title, text] = readFileSync(path.join(site, "blog", f), "utf8").split("\n").filter((l) => l.trim());
  make(path.join("blog", `${f.slice(11, -3)}.png`), { small: "BinX · Blog", title: title.replace(/^# /, ""), text });
}
rmSync(work, { recursive: true, force: true });
