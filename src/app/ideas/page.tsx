import type { Metadata } from "next";

import { Banner } from "@/components/home/kit";
import { MarkdownPage } from "@/components/markdown-page";

export const metadata: Metadata = { title: "Ideas", description: "Ideas for BinX that aren't on the roadmap yet." };

export default function IdeasPage() {
  return (
    <MarkdownPage
      file="IDEAS.md"
      eyebrow="Project"
      before={
        <Banner
          title="Have an idea?"
          text="A way to send ideas from this page is coming soon. Until then, check the roadmap first: it may already be planned."
          href="/roadmap"
          action="See the roadmap"
        />
      }
    />
  );
}
