"use client";

import { Analytics } from "@vercel/analytics/next";

import { plainAddress } from "@/lib/visit-address";

/** Page views, for Vercel's own statistics, without cookies. */
export function Visits() {
  return <Analytics beforeSend={(event) => ({ ...event, url: plainAddress(event.url) })} />;
}
