import "server-only";

import { docs } from "@/lib/content";
import { EXAMPLES } from "@/lib/examples";

export interface PaletteIndex {
  docs: { href: string; title: string; group: string }[];
  sections: { href: string; title: string; pageTitle: string }[];
  examples: { id: string; title: string }[];
}

/** Everything the command palette can jump to, built once on the server. */
export async function paletteIndex(): Promise<PaletteIndex> {
  const all = await docs();
  return {
    docs: all.map((d) => ({ href: `/docs/${d.slug}`, title: d.doc.title, group: d.group })),
    sections: all.flatMap((d) =>
      d.doc.headings.filter((h) => h.depth <= 3).map((h) => ({ href: `/docs/${d.slug}#${h.id}`, title: h.text, pageTitle: d.doc.title })),
    ),
    examples: EXAMPLES.map((e) => ({ id: e.id, title: e.title })),
  };
}
