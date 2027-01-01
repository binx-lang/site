/** The site's main sections, used by the header, the footer and the command palette. */
export const SECTIONS = [
  { href: "/docs", title: "Docs", key: "d", description: "Guides and the language reference" },
  { href: "/playground", title: "Playground", key: "p", description: "Write and run BinX in your browser" },
  { href: "/science", title: "Science", key: "e", description: "DNA, epidemics, simulations: what BinX can do for research" },
  { href: "/packages", title: "Packages", key: "k", description: "The standard library and packages" },
  { href: "/roadmap", title: "Roadmap", key: "r", description: "What's done and what's next" },
  { href: "/blog", title: "Blog", key: "b", description: "News about BinX, and how it works inside" },
  { href: "/places", title: "Places", key: "m", description: "A map of the cities that people visited us from" },
  { href: "/faq", title: "FAQ", key: "f", description: "Why no classes, no null, no garbage collector, and other questions" },
  { href: "/changelog", title: "Changelog", key: "c", description: "What changed, release by release" },
  { href: "/ideas", title: "Ideas", key: "i", description: "Ideas for BinX, and how to suggest one" },
  { href: "/security", title: "Security", key: "s", description: "Report a vulnerability" },
  { href: "/about", title: "About", key: "a", description: "Why BinX exists, and the cat behind the name" },
] as const;

export const HEADER_SECTIONS = SECTIONS.filter((s) => ["/docs", "/playground", "/science", "/packages", "/roadmap", "/blog"].includes(s.href));

/** The compiler's code, where people give it a star. */
export const REPOSITORY = "https://github.com/binx-lang/compiler";

/** Placeholder domain until the project's real one is chosen: change it here only. */
export const SITE_DOMAIN = "binx-lang.org";
export const SECURITY_EMAIL = `security@${SITE_DOMAIN}`;
