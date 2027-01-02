"use client";

import { Analytics } from "@vercel/analytics/next";
import { useSyncExternalStore } from "react";

import { choice, subscribe } from "@/lib/statistics";
import { plainAddress } from "@/lib/visit-address";

/** Page views, for Vercel's own statistics: without cookies, and only when the visitor's
    visits are counted. */
export function Visits() {
  const chosen = useSyncExternalStore(subscribe, choice, () => "no" as const);
  if (chosen === "no") return null;
  return <Analytics beforeSend={(event) => (choice() === "no" ? null : { ...event, url: plainAddress(event.url) })} />;
}
