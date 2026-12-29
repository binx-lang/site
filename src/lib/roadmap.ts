import "server-only";

import { readMarkdown } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

const FILE = "docs/roadmap.md";

/** The lists at the top of the roadmap, in this order. */
const STAGES = ["Being built now", "Next", "Later"];

export type RoadmapItem = { title: string; area: string; html: string };
export type RoadmapStage = { id: string; title: string; text: string; items: RoadmapItem[] };

/**
 * docs/roadmap.md, taken apart: three lists whose entries read
 * `- **Title** (Area): text`, and the rest as it is. An entry written any other
 * way stops the build, so none can go missing from the page.
 */
export async function readRoadmap(): Promise<{ stages: RoadmapStage[]; rest: string }> {
  const { body } = await readMarkdown(FILE);
  const sections = body.split(/^## /m).slice(1);
  const stages: RoadmapStage[] = [];
  const rest: string[] = [];

  for (const section of sections) {
    const end = section.indexOf("\n");
    const title = section.slice(0, end).trim();
    if (!STAGES.includes(title)) {
      rest.push(`## ${section}`);
      continue;
    }

    const lines = section.slice(end).split("\n").filter(Boolean);
    const items: RoadmapItem[] = [];
    for (const line of lines.filter((l) => l.startsWith("- "))) {
      const entry = /^- \*\*(.+?)\*\* \((\w+)\): (.+)$/.exec(line);
      if (!entry) throw new Error(`${FILE}: write this as "- **Title** (Area): text": ${line}`);
      const [, name, area, text] = entry;
      items.push({ title: name.replaceAll("`", ""), area, html: await renderMarkdown(text[0].toUpperCase() + text.slice(1), FILE) });
    }
    stages.push({ id: title.toLowerCase().replaceAll(" ", "-"), title, text: lines.filter((l) => !l.startsWith("- ")).join(" "), items });
  }

  const missing = STAGES.filter((s) => !stages.some((x) => x.title === s));
  if (missing.length > 0) throw new Error(`${FILE}: no "## ${missing[0]}"`);
  return { stages, rest: await renderMarkdown(rest.join("\n"), FILE) };
}
