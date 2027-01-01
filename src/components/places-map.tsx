"use client";

import { useEffect, useState } from "react";

import { HEIGHT, WIDTH, isNew, type Place, spot } from "@/lib/places";

/** The world in dots, a dot for each city, and the visitor's own while the page is open. */
export function PlacesMap({ land, list }: { land: string; list: Place[] }) {
  const [you, setYou] = useState<Place | null>(null);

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
            <span className="text-muted-foreground">{isNew(you, list) ? "You're our first dot near here." : "You're on the map."}</span>
          </>
        )}
      </p>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`A map of the world with a dot for each city: ${list.map((p) => p.city).join(", ")}`} className="mt-4 w-full">
        <path d={land} className="stroke-muted-foreground/35" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        {list.map((p) => {
          const { x, y } = spot(p);
          return (
            <circle key={`${p.city}, ${p.country}`} cx={x} cy={y} r="5" className="fill-brand">
              <title>{p.city}</title>
            </circle>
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
    </div>
  );
}
