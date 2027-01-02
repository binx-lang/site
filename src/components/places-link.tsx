"use client";

import { Earth } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import type { Place } from "@/lib/places";
import { cn } from "@/lib/utils";

const EACH = 4_000; // ms that a city is greeted

/** The way to the map of /places: says hello to the cities that people visit from, one
    after the other. Where there's no room, a globe with the same light. */
export function PlacesLink() {
  const active = usePathname() === "/places";
  const [cities, setCities] = useState<string[]>([]);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    // Nobody sees the names on a small screen, or wants them to change with less motion.
    if (!window.matchMedia("(min-width: 80rem) and (prefers-reduced-motion: no-preference)").matches) return;
    const stop = new AbortController();
    fetch("/places/list", { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((list: Place[]) => {
        // Not the same one first on every page.
        const from = Math.floor(Math.random() * list.length);
        setCities([...list.slice(from), ...list.slice(0, from)].map((p) => p.city));
      })
      // It greets the world then.
      .catch(() => {});
    return () => stop.abort();
  }, []);

  useEffect(() => {
    if (cities.length === 0) return;
    const timer = setInterval(() => !document.hidden && setTurn((n) => n + 1), EACH);
    return () => clearInterval(timer);
  }, [cities]);

  // The world, and then each city.
  const at = turn % (cities.length + 1);
  const name = at === 0 ? "world" : cities[at - 1];
  return (
    <Link
      href="/places"
      aria-label="Places: the cities people visit BinX from"
      aria-current={active ? "page" : undefined}
      title="See where people visit BinX from"
      className={cn(
        "hover:text-foreground hover:bg-muted/60 group relative flex h-9 min-w-9 items-center justify-center gap-2 rounded-lg text-sm transition-colors xl:px-3",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <Earth className="size-[1.15rem] xl:hidden" aria-hidden="true" />
      <span className="absolute top-1.5 right-1.5 flex size-2 xl:static" aria-hidden="true">
        <span className="bg-brand/60 absolute size-2 rounded-full motion-safe:animate-ping" />
        <span className="bg-brand relative size-2 rounded-full" />
      </span>
      <span className="hidden max-w-52 truncate xl:block" aria-hidden="true">
        Hello,{" "}
        <span key={turn} className="places-hello text-foreground font-medium">
          {name}
        </span>
      </span>
    </Link>
  );
}
