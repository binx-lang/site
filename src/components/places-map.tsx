"use client";

import { type PointerEvent, useEffect, useState } from "react";

import { HEIGHT, WIDTH, countries, isNew, label, type Place, spot, under } from "@/lib/places";

const EVERY = 10_000; // ms between two looks for new cities

// How far from a dot its name shows, in pixels of the screen: the dots are small, and a
// finger isn't.
const REACH = { mouse: 14, finger: 26 };

const DOT = 5; // a dot's radius, on the map
const MOST = 8; // names shown at once

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const key = (p: Place) => `${p.city}, ${p.country}`;

/** The world in dots, and a dot for each city, with its name under the mouse or a finger:
    new ones appear while the page is open. */
export function PlacesMap({ land, first }: { land: string; first: Place[] }) {
  const [you, setYou] = useState<Place | null>(null);
  const [list, setList] = useState(first);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const [shown, setShown] = useState<Place[]>([]);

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

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const scale = WIDTH / box.width;
    const reach = e.pointerType === "mouse" ? REACH.mouse : REACH.finger;
    const at = { x: (e.clientX - box.left) * scale, y: (e.clientY - box.top) * scale };
    // Dots that cover each other's middle are one to the eye. On a phone, so are those
    // that are four pixels apart.
    setShown(under(you ? [you, ...list] : list, at, reach * scale, Math.max(DOT, 4 * scale)));
  };

  const at = you && spot(you);
  const name = shown.length > 0 && spot(shown[0]);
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
      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`A map of the world with a dot for each city: ${list.map((p) => p.city).join(", ")}`}
          className={`block w-full ${name ? "cursor-pointer" : ""}`}
          onPointerMove={point}
          onPointerDown={point}
          // A finger that's lifted leaves too, and the name is still to be read.
          onPointerLeave={(e) => e.pointerType === "mouse" && setShown([])}
        >
          <path d={land} className="stroke-muted-foreground/35" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          {list.map((p) => {
            const { x, y } = spot(p);
            return (
              <g key={key(p)}>
                {fresh.has(key(p)) && <circle cx={x} cy={y} r="14" className="fill-brand/40 origin-center [transform-box:fill-box] motion-safe:animate-ping" />}
                <circle cx={x} cy={y} r={DOT} className="fill-brand" />
              </g>
            );
          })}
          {at && (
            <g>
              <circle cx={at.x} cy={at.y} r="14" className="fill-brand/40 origin-center [transform-box:fill-box] motion-safe:animate-ping" />
              <circle cx={at.x} cy={at.y} r="7" className="fill-brand stroke-background" strokeWidth="2" />
            </g>
          )}
          {name && <circle cx={name.x} cy={name.y} r="10" className="stroke-brand" strokeWidth="2" fill="none" />}
        </svg>
        {name && (
          <span
            className="bg-popover text-popover-foreground pointer-events-none absolute z-10 rounded-sm border px-2 py-1 text-sm font-medium whitespace-nowrap shadow-md"
            style={{
              left: `${(name.x / WIDTH) * 100}%`,
              top: `${(name.y / HEIGHT) * 100}%`,
              // Above its dot, and inside the map at its edges.
              translate: `${name.x < WIDTH * 0.15 ? "-10%" : name.x > WIDTH * 0.85 ? "-90%" : "-50%"} ${name.y < HEIGHT * 0.15 ? "14px" : "calc(-100% - 14px)"}`,
            }}
          >
            {shown.slice(0, MOST).map((p) => (
              <span key={key(p)} className="block">
                {label(p)}
              </span>
            ))}
            {shown.length > MOST && <span className="text-muted-foreground block">and {shown.length - MOST} more</span>}
          </span>
        )}
      </div>
      <p className="text-muted-foreground mx-auto mt-8 max-w-2xl text-center text-sm">
        {count(list.length, "city", "cities")} in {count(countries(list), "country", "countries")} so far, and new ones show up as people arrive. A city is
        guessed from the connection, so it may be a town away. We keep nothing about who was there or when.
      </p>
    </div>
  );
}
