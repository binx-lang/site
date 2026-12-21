import "server-only";

import rehypeShiki from "@shikijs/rehype";
import type { Element, Root as HastRoot } from "hast";
import type { Code, Root as MdRoot } from "mdast";
import path from "node:path";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { createHighlighter, type LanguageRegistration } from "shiki";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import binxGrammar from "../../content/grammar/binx.tmLanguage.json";
import { siteHref } from "@/lib/content";

export const binxLanguage = { ...binxGrammar, name: "binx", aliases: ["bx"] } as unknown as LanguageRegistration;

/** Unlabelled code blocks in the docs are mostly BinX; the rest are shell output, diagrams or errors. */
function guessLanguage(code: string): string {
  if (/^(error|warning|panic|---|\s*\$ )/m.test(code) && !/^\s*fn /m.test(code)) return "text";
  if (/(^|\n)\s*(fn|type|import|let|var|match|for|while|if)\b|\bend\s*$/m.test(code)) return "binx";
  return "text";
}

function remarkCodeLanguages() {
  return (tree: MdRoot) => {
    visit(tree, "code", (node: Code) => {
      if (!node.lang) node.lang = guessLanguage(node.value);
      if (node.lang === "bx") node.lang = "binx";
    });
  };
}

/** Links between markdown files (`cli.md#flags`, `../README.md`) point at the site's pages. */
function rehypeSiteLinks(file: string) {
  return () => (tree: HastRoot) => {
    visit(tree, "element", (el: Element) => {
      if (el.tagName !== "a" || typeof el.properties?.href !== "string") return;
      const href = el.properties.href;
      if (/^[a-z]+:/i.test(href) || href.startsWith("#")) {
        if (/^https?:/.test(href)) {
          el.properties.target = "_blank";
          el.properties.rel = ["noreferrer"];
        }
        return;
      }
      const [target, hash] = href.split("#");
      const repoFile = path.posix.normalize(path.posix.join(path.posix.dirname(file), target));
      const page = siteHref(repoFile);
      if (page) {
        el.properties.href = hash ? `${page}#${hash}` : page;
      } else if (!repoFile.startsWith("..")) {
        // A file of the compiler's repository without a page here (a test,
        // a benchmark): shown on GitHub.
        const url = `https://github.com/binx-lang/compiler/blob/main/${repoFile}`;
        el.properties.href = hash ? `${url}#${hash}` : url;
        el.properties.target = "_blank";
        el.properties.rel = ["noreferrer"];
      }
    });
  };
}

/** Renders a repository markdown file to HTML, with BinX code highlighted in both themes. */
export async function renderMarkdown(body: string, file: string): Promise<string> {
  const out = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkCodeLanguages)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeSiteLinks(file))
    .use(rehypeShiki, {
      themes: { light: "github-light", dark: "github-dark-dimmed" },
      defaultColor: false,
      langs: [binxLanguage, "sh", "bash", "json", "c", "rust", "go", "toml"],
      fallbackLanguage: "text" as const,
    })
    .use(rehypeStringify)
    .process(body);
  return String(out);
}

/** One code sample as highlighted HTML (both themes). */
export async function highlight(code: string, lang = "binx"): Promise<string> {
  const hl = await highlighter();
  return hl.codeToHtml(code, { lang, themes: { light: "github-light", dark: "github-dark-dimmed" }, defaultColor: false });
}

let shared: ReturnType<typeof createHighlighter> | null = null;

function highlighter() {
  shared ??= createHighlighter({ themes: ["github-light", "github-dark-dimmed"], langs: [binxLanguage, "sh", "json", "proto", "php", "python", "ruby", "javascript", "typescript", "go", "rust", "java", "csharp", "kotlin", "swift", "elixir"] });
  return shared;
}
