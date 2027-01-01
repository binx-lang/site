"use client";

import { SpeedInsights } from "@vercel/speed-insights/next";

/** How fast pages load for the people who open them, measured by Vercel. Only the
    page's path is sent: the rest of an address can hold somebody's code. */
export function Speed() {
  return <SpeedInsights beforeSend={(event) => ({ ...event, url: event.url.split(/[?#]/)[0] })} />;
}
