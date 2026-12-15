import type { Metadata } from "next";

import { MarkdownPage } from "@/components/markdown-page";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Why BinX has no classes, no null and no garbage collector, how fast it really is, and other questions.",
};

export default function FaqPage() {
  return <MarkdownPage file="docs/faq.md" eyebrow="Project" />;
}
