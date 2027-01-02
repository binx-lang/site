"use client";

import { Earth } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import type { Place } from "@/lib/places";
import { cn } from "@/lib/utils";

/** The way to the map of /places: says hello to the city that the visitor comes from, or
    to the world. Where there's no room, a globe with the same light. */
export function PlacesLink() {
  const active = usePathname() === "/places";
  const [city, setCity] = useState("");

  useEffect(() => {
    // Nobody sees the name on a small screen.
    if (!window.matchMedia("(min-width: 80rem)").matches) return;
    const stop = new AbortController();
    // Only asks: a city is put on the map elsewhere (lib/statistics.ts).
    fetch("/places/here", { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((here: Place | null) => setCity(here?.city ?? ""))
      // It greets the world then.
      .catch(() => {});
    return () => stop.abort();
  }, []);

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
        <span key={city} className="places-hello text-foreground font-medium">
          {city || "world"}
        </span>
      </span>
    </Link>
  );
}
