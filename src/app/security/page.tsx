import { Mail, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";

import { MarkdownPage } from "@/components/markdown-page";
import { SECURITY_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Security", description: "How to report a vulnerability in BinX." };

export default function SecurityPage() {
  return (
    <MarkdownPage
      file="SECURITY.md"
      eyebrow="Project"
      before={
        <div className="bg-muted/40 mb-10 flex max-w-[74ch] flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center">
          <ShieldCheck className="text-brand size-8 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Found a vulnerability?</p>
            <p className="text-muted-foreground mt-1 text-sm">Report it privately by email, not in a public issue. You&apos;ll get a reply, and credit when it&apos;s fixed.</p>
          </div>
          <a
            href={`mailto:${SECURITY_EMAIL}?subject=${encodeURIComponent("BinX security report")}`}
            className="bg-primary text-primary-foreground inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-medium"
          >
            <Mail className="size-4" /> {SECURITY_EMAIL}
          </a>
        </div>
      }
    />
  );
}
