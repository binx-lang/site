import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const site = path.join(import.meta.dirname, "..", "..");

// WhatsApp shows nothing for a picture over 300 KB or so, and the others want this size.
test("every picture of a shared link is there, 1200 by 630 and small", () => {
  const articles = readdirSync(path.join(site, "blog")).filter((f) => /^\d{4}-\d\d-\d\d-.+\.md$/.test(f));
  assert.ok(articles.length > 0);
  for (const file of ["binx.png", ...articles.map((f) => `blog/${f.slice(11, -3)}.png`)]) {
    const png = readFileSync(path.join(site, "public", "share", file)); // missing: npm run share
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], file);
    assert.ok(png.length < 300_000, `${file}: ${png.length} bytes`);
  }
});
