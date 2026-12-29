"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type PackageGroup = {
  /** Also the address: /packages#databases shows this group only. */
  id: string;
  title: string;
  text: string;
  cards: { names: string[]; card: ReactNode }[];
};

const ALL = "all";

/**
 * The official packages under a few headings, with a button for each group and a
 * search. Every card stays in the page, so the browser's own search, links to one
 * package and readers without JavaScript find them all.
 */
export function PackageGroups({ groups }: { groups: PackageGroup[] }) {
  const [group, setGroup] = useState(ALL);
  const [query, setQuery] = useState("");
  // The first names of the cards that have the words; null when nothing is searched.
  const [found, setFound] = useState<Set<string> | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLDivElement>());

  useEffect(() => {
    const follow = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (groups.some((g) => g.id === id)) {
        setGroup(id);
        box.current?.scrollIntoView();
        return;
      }

      // A link to one package shows it, whatever was chosen before.
      const card = [...cards.current.values()].find((c) => c.id === id);
      if (card && card.offsetParent === null) {
        setGroup(ALL);
        setQuery("");
        setFound(null);
        requestAnimationFrame(() => card.scrollIntoView());
      }
    };

    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [groups]);

  const toTop = () => {
    if ((box.current?.getBoundingClientRect().top ?? 0) < 0) box.current?.scrollIntoView();
  };

  const pick = (id: string) => {
    setGroup(id);
    search("");
    window.history.replaceState(null, "", id === ALL ? window.location.pathname : `#${id}`);
    toTop();
  };

  const search = (text: string) => {
    setQuery(text);
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      setFound(null);
      return;
    }

    // A search looks in every group.
    setGroup(ALL);
    // The words of a group count for all of it: "login" finds passkeys too.
    const has = new Set<string>();
    for (const g of groups) {
      for (const c of g.cards) {
        const card = cards.current.get(c.names[0])?.querySelector(".home-pkg-text");
        const about = `${g.title} ${g.text} ${c.names.join(" ")} ${card?.textContent ?? ""}`.toLowerCase();
        if (words.every((w) => about.includes(w))) has.add(c.names[0]);
      }
    }
    setFound(has);
    toTop();
  };

  const count = (g: PackageGroup) => g.cards.reduce((n, c) => n + c.names.length, 0);
  const total = groups.reduce((n, g) => n + count(g), 0);
  const visible = (c: PackageGroup["cards"][number]) => !found || found.has(c.names[0]);
  const shown = groups.filter((g) => group === ALL || g.id === group).reduce((n, g) => n + g.cards.filter(visible).reduce((m, c) => m + c.names.length, 0), 0);

  const button = (id: string, title: string, n: number) => (
    <button key={id} type="button" aria-pressed={group === id && !found} onClick={() => pick(id)} className={cn(group === id && !found && "is-active")}>
      {title} <span className="home-pkg-count">{n}</span>
    </button>
  );

  return (
    <div ref={box} className="home-pkg-list">
      <div className="home-pkg-filter">
        <input
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Search the packages: login, excel, queue…"
          aria-label="Search the packages"
        />
        <div role="group" aria-label="Show one group" className="home-chips">
          {button(ALL, "All", total)}
          {groups.map((g) => button(g.id, g.title, count(g)))}
        </div>
        <p className="sr-only" role="status">
          {shown} packages shown
        </p>
      </div>

      {groups.map((g) => (
        <section key={g.id} className="home-pkg-group" aria-labelledby={`group-${g.id}`} hidden={(group !== ALL && g.id !== group) || !g.cards.some(visible)}>
          <header>
            <h3 id={`group-${g.id}`}>{g.title}</h3>
            <p className="home-body">{g.text}</p>
            <ul aria-label={`Packages in ${g.title}`}>
              {g.cards.filter(visible).flatMap((c) =>
                c.names.map((name) => (
                  <li key={name}>
                    <a href={`#${c.names[0]}`} className="home-tag">
                      {name}
                    </a>
                  </li>
                )),
              )}
            </ul>
          </header>
          <div className="home-pkg-cards">
            {g.cards.map((c) => (
              <div
                key={c.names[0]}
                id={c.names[0]}
                hidden={!visible(c)}
                ref={(el) => {
                  if (el) cards.current.set(c.names[0], el);
                  else cards.current.delete(c.names[0]);
                }}
              >
                {c.card}
              </div>
            ))}
          </div>
        </section>
      ))}

      {found?.size === 0 && (
        <p className="home-body home-pkg-none">
          No official package has those words. Yours may be on GitHub: <code>binx add</code> takes any address.
        </p>
      )}
    </div>
  );
}
