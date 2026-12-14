import { Lightbulb } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { MarkdownPage } from "@/components/markdown-page";

export const metadata: Metadata = { title: "Ideas", description: "Ideas for BinX that aren't on the roadmap yet." };

export default function IdeasPage() {
  return (
    <MarkdownPage
      file="IDEAS.md"
      eyebrow="Project"
      before={
        <div className="bg-muted/40 mb-10 flex max-w-[74ch] gap-4 rounded-2xl border p-6">
          <Lightbulb className="text-brand size-6 shrink-0" />
          <div>
            <p className="font-semibold">Have an idea?</p>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              A way to send ideas from this page is coming soon. Until then, check the{" "}
              <Link href="/roadmap" className="text-brand underline underline-offset-4">
                roadmap
              </Link>{" "}
              first: it may already be planned.
            </p>
          </div>
        </div>
      }
    />
  );
}
