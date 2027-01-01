import "server-only";

import { articles } from "./blog";
import { docs } from "./content";

/** The end of every page's title but the first one's (app/layout.tsx). */
export const TITLE_END = " · BinX";
export const HOME_TITLE = "BinX: joyful to write, seriously fast";

// The pages that aren't docs, as their own files name them.
const PAGES: Record<string, string> = {
  about: "About",
  blog: "Blog",
  cat: "Binx",
  changelog: "Changelog",
  docs: "Documentation",
  faq: "FAQ",
  ideas: "Ideas",
  packages: "Packages",
  places: "Places",
  playground: "Playground",
  privacy: "Privacy",
  roadmap: "Roadmap",
  science: "Science",
  security: "Security",
};

/** Each page's address and title: what counts visits needs the next page's title
    before that page is on the screen. */
export async function pageTitles(): Promise<Record<string, string>> {
  const named = [...Object.entries(PAGES), ...(await docs()).map((d) => [`docs/${d.slug}`, d.doc.title]), ...(await articles()).map((a) => [`blog/${a.slug}`, a.title])];
  return { "/": HOME_TITLE, ...Object.fromEntries(named.map(([path, title]) => [`/${path}`, title + TITLE_END])) };
}
