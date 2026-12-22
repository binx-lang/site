import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DocArticle } from "@/components/docs/doc-article";
import { DOCS, docBySlug, docs } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

// Getting started has a page of its own (docs/getting-started/page.tsx).
export function generateStaticParams() {
  return DOCS.filter((d) => d.slug !== "getting-started").map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const found = await docBySlug((await params).slug);
  return found ? { title: found.doc.title, description: found.doc.summary } : {};
}

export default async function DocPage({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  const found = await docBySlug(slug);
  if (!found) notFound();
  const all = await docs();
  const i = all.findIndex((d) => d.slug === slug);
  const page = (k: number) => (all[k] ? { href: `/docs/${all[k].slug}`, title: all[k].doc.title } : undefined);
  const html = await renderMarkdown(found.doc.body, found.file);
  return (
    <DocArticle
      eyebrow={
        <>
          <Link href="/docs" className="hover:text-foreground">
            Docs
          </Link>
          <span>/</span>
          <span>{found.group}</span>
        </>
      }
      title={found.doc.title}
      html={html}
      headings={found.doc.headings}
      source={found.file}
      minutes={Math.max(1, Math.round(found.doc.words / 230))}
      prev={page(i - 1)}
      next={page(i + 1)}
    />
  );
}
