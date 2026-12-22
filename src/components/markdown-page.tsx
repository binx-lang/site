import { DocArticle } from "@/components/docs/doc-article";
import { HomeMotion } from "@/components/home/motion";
import { readMarkdown } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

/**
 * A top-level page rendered from one markdown file in the repository
 * (roadmap, changelog, FAQ, ideas, security), on the site's page system: the
 * same width and type as every page, the text in a reading column. A `hero`
 * replaces the article's own title; `before` and `after` sit around the text.
 */
export async function MarkdownPage({
  file,
  eyebrow,
  hero,
  before,
  after,
}: {
  file: string;
  eyebrow: string;
  hero?: React.ReactNode;
  before?: React.ReactNode;
  after?: React.ReactNode;
}) {
  const doc = await readMarkdown(file);
  const html = await renderMarkdown(doc.body, file);
  return (
    <main id="main" className="home">
      <HomeMotion />
      {hero}
      <div className="home-wrap home-reading">
        {before}
        <DocArticle
          eyebrow={eyebrow}
          title={doc.title}
          html={html}
          headings={doc.headings}
          source={file}
          minutes={Math.max(1, Math.round(doc.words / 230))}
          hideTitle={!!hero}
        />
        {after}
      </div>
    </main>
  );
}
