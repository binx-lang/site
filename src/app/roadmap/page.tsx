import type { Metadata } from "next";

import { MarkdownPage } from "@/components/markdown-page";

export const metadata: Metadata = { title: "Roadmap", description: "What's done, in progress and planned for BinX." };

export default function RoadmapPage() {
  return <MarkdownPage file="docs/roadmap.md" eyebrow="Project" />;
}
