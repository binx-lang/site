import type { Metadata } from "next";

import { MarkdownPage } from "@/components/markdown-page";

export const metadata: Metadata = { title: "Changelog", description: "What changed in BinX, newest first." };

export default function ChangelogPage() {
  return <MarkdownPage file="CHANGELOG.md" eyebrow="Project" />;
}
