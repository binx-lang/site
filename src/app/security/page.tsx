import type { Metadata } from "next";

import { Banner } from "@/components/home/kit";
import { MarkdownPage } from "@/components/markdown-page";
import { SECURITY_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Security", description: "How to report a vulnerability in BinX." };

export default function SecurityPage() {
  return (
    <MarkdownPage
      file="SECURITY.md"
      eyebrow="Project"
      before={
        <Banner
          title="Found a vulnerability?"
          text="Report it privately by email, not in a public issue. You'll get a reply, and credit when it's fixed."
          href={`mailto:${SECURITY_EMAIL}?subject=${encodeURIComponent("BinX security report")}`}
          action={SECURITY_EMAIL}
        />
      }
    />
  );
}
