"use client";

import { useEffect, useState } from "react";

import { HEIGHT, WIDTH, countries, isNew, type Place, spot } from "@/lib/places";

const EVERY = 10_000; // ms between two looks for new cities

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const key = (p: Place) => `${p.city}, ${p.country}`;

/** The world in dots, and a dot for each city: new ones appear while the page is open. */
export function PlacesMap({ land, first }: { land: string; first: Place[] }) {
  const [you, setYou] = useState<Place | null>(null);
  const [list, setList] = useState(first);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const stop = new AbortController();
    let known = new Set(first.map(key));
    let looked = false;
    const look = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/places/list", { signal: stop.signal });
        if (!res.ok) return;
        const now: Place[] = await res.json();
        // What was there when the page opened isn't news.
        if (looked) setFresh(new Set(now.map(key).filter((k) => !known.has(k))));
        looked = true;
        known = new Set(now.map(key));
        setList(now);
      } catch {
        // The next look may have more luck; the map stays as it is.
      }
    };
    void look();
    const timer = setInterval(look, EVERY);
    return () => {
      clearInterval(timer);
      stop.abort();
    };
  }, [first]);

  useEffect(() => {
    const stop = new AbortController();
    fetch("/places/here", { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then(setYou)
      // Without an answer, the map is there all the same.
      .catch(() => {});
    return () => stop.abort();
  }, []);

  const at = you && spot(you);
  return (
    <div>
      <p className="min-h-16 text-center" aria-live="polite">
        {you && (
          <>
            <strong className="text-xl font-semibold">Hello, {you.city}!</strong>
            <br />
            <span className="text-muted-foreground">{isNew(you, first) ? "You're our first dot near here." : "You're on the map."}</span>
          </>
        )}
      </p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`A map of the world with a dot for each city: ${list.map((p) => p.city).join(", ")}`} className="mt-4 w-full">
        <path d={land} className="stroke-muted-foreground/35" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        {list.map((p) => {
          const { x, y } = spot(p);
          return (
            <g key={key(p)}>
              {fresh.has(key(p)) && <circle cx={x} cy={y} r="14" className="fill-brand/40 origin-center [transform-box:fill-box] motion-safe:animate-ping" />}
              <circle cx={x} cy={y} r="5" className="fill-brand">
                <title>{p.city}</title>
              </circle>
            </g>
          );
        })}
        {at && (
          <g>
            <circle cx={at.x} cy={at.y} r="14" className="fill-brand/40 origin-center [transform-box:fill-box] motion-safe:animate-ping" />
            <circle cx={at.x} cy={at.y} r="7" className="fill-brand stroke-background" strokeWidth="2">
              <title>{`You, near ${you.city}`}</title>
            </circle>
          </g>
        )}
      </svg>
      <p className="text-muted-foreground mx-auto mt-8 max-w-2xl text-center text-sm">
        {count(list.length, "city", "cities")} in {count(countries(list), "country", "countries")} so far, and new ones show up as people arrive. A city is
        guessed from the connection, so it may be a town away. We keep its name and nothing about who was there or when.
      </p>
    </div>
  );
}
