import { DocArticle } from "@/components/docs/doc-article";
import { readMarkdown } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

/** A top-level page rendered from one markdown file in the repository (roadmap, changelog, ideas, security). */
export async function MarkdownPage({ file, eyebrow, before }: { file: string; eyebrow: string; before?: React.ReactNode }) {
  const doc = await readMarkdown(file);
  const html = await renderMarkdown(doc.body, file);
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      {before}
      <DocArticle
        eyebrow={eyebrow}
        title={doc.title}
        html={html}
        headings={doc.headings}
        source={file}
        minutes={Math.max(1, Math.round(doc.words / 230))}
      />
    </main>
  );
}
