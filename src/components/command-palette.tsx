"use client";

import {
  BookOpen,
  Code2,
  Command,
  CornerDownLeft,
  FileText,
  Hash,
  Home,
  Monitor,
  Moon,
  Search,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import * as React from "react";

import { queryWords } from "@/components/docs/docs-search";
import { markWords, useDocsSearch } from "@/components/docs/use-docs-search";
import { SearchHighlight } from "@/components/search-highlight";
import { fuzzyMatch, highlightRuns } from "@/lib/fuzzy";
import type { PaletteIndex } from "@/lib/palette-index";
import { SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The site-wide command palette (`/`, ⌘K / Ctrl+K, or the search button in the header; `/` is ignored while typing in a field or the playground editor): every page, every
 * docs page and section, playground examples, and actions (theme). Fuzzy matching with the typed
 * letters highlighted, accents and case ignored. Two-key shortcuts (`G` then `D`) open the main pages;
 * `?` lists them. Recently used rows come first when nothing is typed.
 */

interface Row {
  id: string;
  group: "Pages" | "Docs" | "Sections" | "Examples" | "Actions" | "Recent";
  icon: LucideIcon;
  title: string;
  detail?: string;
  href?: string;
  run?: () => void;
  shortcut?: string[];
  /** A few words from the page around what was searched. */
  snippet?: string;
  /** Only shown when the person types (there are many). */
  searchOnly?: boolean;
}

interface PaletteApi {
  open: () => void;
}

const Ctx = React.createContext<PaletteApi>({ open: () => {} });

export function usePalette(): PaletteApi {
  return React.useContext(Ctx);
}

const RECENT_KEY = "binx.palette.recent";
const GROUP_ORDER: Row["group"][] = [
  "Recent",
  "Pages",
  "Actions",
  "Docs",
  "Examples",
  "Sections",
];

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) ||
    el.isContentEditable ||
    !!el.closest(".cm-editor")
  );
}

export function CommandPalette({
  index,
  children,
}: {
  index: PaletteIndex;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [open, setOpen] = React.useState(false);
  const [help, setHelp] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  // Read once on the client (the palette only renders there, when opened).
  const [recent, setRecent] = React.useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    } catch {
      return [];
    }
  });
  const listRef = React.useRef<HTMLDivElement>(null);

  const rows = React.useMemo<Row[]>(() => {
    const pages: Row[] = [
      {
        id: "page:/",
        group: "Pages",
        icon: Home,
        title: "Home",
        href: "/",
        shortcut: ["G", "H"],
      },
      ...SECTIONS.map((s) => ({
        id: `page:${s.href}`,
        group: "Pages" as const,
        icon:
          s.href === "/playground"
            ? Code2
            : s.href === "/docs"
              ? BookOpen
              : FileText,
        title: s.title,
        detail: s.description,
        href: s.href,
        shortcut: ["G", s.key.toUpperCase()],
      })),
    ];
    const actions: Row[] = [
      {
        id: "theme:light",
        group: "Actions",
        icon: Sun,
        title: "Light theme",
        run: () => setTheme("light"),
      },
      {
        id: "theme:dark",
        group: "Actions",
        icon: Moon,
        title: "Dark theme",
        run: () => setTheme("dark"),
      },
      {
        id: "theme:system",
        group: "Actions",
        icon: Monitor,
        title: "Theme: follow the system",
        run: () => setTheme("system"),
      },
      {
        id: "help:shortcuts",
        group: "Actions",
        icon: Command,
        title: "Keyboard shortcuts",
        run: () => setHelp(true),
        shortcut: ["?"],
      },
    ];
    const docs: Row[] = index.docs.map((d) => ({
      id: `doc:${d.href}`,
      group: "Docs",
      icon: BookOpen,
      title: d.title,
      detail: d.group,
      href: d.href,
    }));
    const sections: Row[] = index.sections.map((s) => ({
      id: `sec:${s.href}`,
      group: "Sections",
      icon: Hash,
      title: s.title,
      detail: s.pageTitle,
      href: s.href,
      searchOnly: true,
    }));
    const examples: Row[] = index.examples.map((e) => ({
      id: `ex:${e.id}`,
      group: "Examples",
      icon: Code2,
      title: e.title,
      detail: "Open in the playground",
      href: `/playground?example=${e.id}`,
    }));
    return [...pages, ...actions, ...docs, ...examples, ...sections];
  }, [index, setTheme]);

  // What the docs say, not only their titles: the same search as the docs sidebar.
  const { hits: docHits } = useDocsSearch(open ? query : "", "site");
  const words = React.useMemo(() => markWords(query), [query]);

  const visible = React.useMemo(() => {
    const q = query.trim();
    const words = queryWords(q);
    if (!q) {
      const byId = new Map(rows.map((r) => [r.id, r]));
      const rec = recent
        .map((id) => byId.get(id))
        .filter((r): r is Row => !!r)
        .slice(0, 5)
        .map((r) => ({
          row: { ...r, group: "Recent" as const },
          hits: [] as number[],
        }));
      const recentIds = new Set(rec.map((r) => r.row.id));
      const rest = rows
        .filter(
          (r) => !r.searchOnly && !recentIds.has(r.id) && r.group !== "Docs",
        )
        .map((row) => ({ row, hits: [] as number[] }));
      return [...rec, ...rest];
    }
    const folded = q.toLowerCase();
    const scored = rows
      // A section's title must contain what's typed: letters scattered across
      // a long title ("channel_named..." for "lamba") are noise there.
      .filter(
        (row) =>
          row.group !== "Sections" || row.title.toLowerCase().includes(folded),
      )
      .map((row) => {
        const m = fuzzyMatch(q, row.title);
        // A description counts only when it has what's typed as a whole:
        // scattered letters across a sentence match almost anything.
        const d = row.detail?.toLowerCase().includes(folded)
          ? fuzzyMatch(q, row.detail)
          : null;
        let score = Math.max(
          m?.score ?? -Infinity,
          (d?.score ?? -Infinity) - 300,
        );
        // A pasted error message: most of its words in a section's title.
        if (score === -Infinity && words.length >= 3) {
          const t = row.title.toLowerCase();
          const found = words.filter((w) => t.includes(w)).length;
          if (found >= Math.ceil(words.length * 0.6)) score = 50 * found;
        }
        const weight =
          row.group === "Pages"
            ? 60
            : row.group === "Docs"
              ? 40
              : row.group === "Sections"
                ? 0
                : 20;
        return { row, hits: m?.hits ?? [], score: score + weight };
      })
      .filter((r) => r.score > -Infinity)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40);
    // The docs' full-text results lead the sections, in their order.
    const fromText = docHits.slice(0, 12).map((h, i) => ({
      row: {
        id: `sec:${h.href}`,
        group: "Sections" as const,
        icon: Hash,
        title: h.title,
        detail: h.pageTitle,
        href: h.href,
        snippet: h.snippet,
      },
      hits: [] as number[],
      score: 100000 - i,
    }));
    const inText = new Set(fromText.map((r) => r.row.href));
    scored.splice(
      0,
      scored.length,
      ...fromText,
      ...scored.filter((r) => !(r.row.href && inText.has(r.row.href))),
    );
    // Grouped, groups in a fixed order, best rows first inside each group.
    return GROUP_ORDER.flatMap((g) => scored.filter((r) => r.row.group === g));
  }, [query, rows, recent, docHits]);

  const runRow = React.useCallback(
    (row: Row) => {
      setOpen(false);
      setQuery("");
      const next = [row.id, ...recent.filter((id) => id !== row.id)].slice(
        0,
        8,
      );
      setRecent(next);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* private mode: no recents */
      }
      if (row.href) router.push(row.href);
      row.run?.();
    },
    [recent, router],
  );

  // ⌘K / Ctrl+K, `/`, `?`, and two-key `G` shortcuts.
  React.useEffect(() => {
    let pendingG = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (
        open ||
        help ||
        isTyping(e.target) ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      // "/" opens the search too, like most docs sites.
      if (e.key === "/") {
        e.preventDefault();
        setOpen(true);
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        setHelp(true);
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "g") {
        pendingG = Date.now();
        return;
      }
      if (pendingG && Date.now() - pendingG < 1200) {
        pendingG = 0;
        if (k === "h") {
          router.push("/");
          return;
        }
        const s = SECTIONS.find((x) => x.key === k);
        if (s) router.push(s.href);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, help, router]);

  React.useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, visible.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const r = visible[active];
      if (r) runRow(r.row);
    }
  };

  return (
    <Ctx.Provider value={{ open: () => setOpen(true) }}>
      {children}
      <Dialog.Root
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setQuery("");
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] dark:bg-black/50" />
          <Dialog.Content
            aria-describedby={undefined}
            className="bg-popover text-popover-foreground fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border shadow-2xl"
          >
            <Dialog.Title className="sr-only">Search BinX</Dialog.Title>
            <div className="flex items-center gap-3 border-b px-4">
              <Search className="text-muted-foreground size-4 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                placeholder="Search pages, docs, examples and actions…"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={
                  visible[active] ? `palette-row-${active}` : undefined
                }
                className="h-13 w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
              />
              <kbd className="text-muted-foreground rounded border px-1.5 font-mono text-[10px]">
                esc
              </kbd>
            </div>
            <div
              ref={listRef}
              id="palette-list"
              role="listbox"
              className="max-h-[min(60vh,28rem)] overflow-y-auto p-2"
            >
              {visible.length === 0 && (
                <p className="text-muted-foreground px-3 py-10 text-center text-sm">
                  Nothing matches “{query}”.
                </p>
              )}
              {visible.map(({ row, hits }, i) => {
                const header =
                  i === 0 || visible[i - 1].row.group !== row.group
                    ? row.group
                    : null;
                const Icon = row.icon;
                return (
                  <React.Fragment key={`${row.group}:${row.id}`}>
                    {header && (
                      <p className="text-muted-foreground px-3 pt-3 pb-1.5 text-xs font-medium">
                        {header}
                      </p>
                    )}
                    <div
                      id={`palette-row-${i}`}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      onMouseMove={() => setActive(i)}
                      onClick={() => runRow(row)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm",
                        i === active && "bg-muted",
                      )}
                    >
                      <Icon
                        className={cn(
                          "text-muted-foreground size-4 shrink-0",
                          row.snippet && "self-start mt-0.5",
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">
                          {hits.length === 0 && query.trim() ? (
                            <SearchHighlight text={row.title} words={words} />
                          ) : (
                            highlightRuns(row.title, hits).map((r, k) =>
                              r.hit ? (
                                <mark
                                  key={k}
                                  className="text-brand bg-transparent font-semibold"
                                >
                                  {r.text}
                                </mark>
                              ) : (
                                <React.Fragment key={k}>
                                  {r.text}
                                </React.Fragment>
                              ),
                            )
                          )}
                          {row.detail && (
                            <span className="text-muted-foreground ms-2 text-xs">
                              {row.detail}
                            </span>
                          )}
                        </span>
                        {row.snippet && (
                          <span className="text-muted-foreground mt-0.5 line-clamp-2 text-xs leading-relaxed">
                            <SearchHighlight text={row.snippet} words={words} />
                          </span>
                        )}
                      </span>
                      {row.shortcut && (
                        <span className="flex gap-1">
                          {row.shortcut.map((k) => (
                            <kbd
                              key={k}
                              className="text-muted-foreground rounded border px-1.5 font-mono text-[10px]"
                            >
                              {k}
                            </kbd>
                          ))}
                        </span>
                      )}
                      {i === active && !row.shortcut && (
                        <CornerDownLeft className="text-muted-foreground size-3.5" />
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
            <div className="text-muted-foreground flex items-center gap-4 border-t px-4 py-2.5 text-xs">
              <span>
                <kbd className="font-mono">↑↓</kbd> move
              </span>
              <span>
                <kbd className="font-mono">↵</kbd> open
              </span>
              <span className="ms-auto">
                <kbd className="font-mono">?</kbd> shortcuts
              </span>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={help} onOpenChange={setHelp}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] dark:bg-black/50" />
          <Dialog.Content className="bg-popover fixed top-[15vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border p-6 shadow-2xl">
            <Dialog.Title className="font-semibold">
              Keyboard shortcuts
            </Dialog.Title>
            <Dialog.Description className="text-muted-foreground mt-1 text-sm">
              Anywhere on the site, when you&apos;re not typing.
            </Dialog.Description>
            <ul className="mt-5 space-y-2.5 text-sm">
              <Shortcut keys={["⌘", "K"]} label="Search everything" />
              <Shortcut keys={["/"]} label="Search everything" />
              <Shortcut keys={["G", "H"]} label="Home" />
              {SECTIONS.map((s) => (
                <Shortcut
                  key={s.href}
                  keys={["G", s.key.toUpperCase()]}
                  label={s.title}
                />
              ))}
              <Shortcut
                keys={["⌘", "↵"]}
                label="Run code (in the playground)"
              />
              <Shortcut keys={["?"]} label="This list" />
            </ul>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Ctx.Provider>
  );
}

function Shortcut({ keys, label }: { keys: string[]; label: string }) {
  return (
    <li className="flex items-center justify-between gap-4">
      <span>{label}</span>
      <span className="flex gap-1">
        {keys.map((k) => (
          <kbd
            key={k}
            className="text-muted-foreground min-w-6 rounded border px-1.5 py-0.5 text-center font-mono text-xs"
          >
            {k}
          </kbd>
        ))}
      </span>
    </li>
  );
}
