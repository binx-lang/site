/*
  Counting a page without knowing who opened it. The browser tells this site which
  page was opened, and the site tells Google Analytics: Google never sees the
  visitor's address, browser or cookies, only what's in `report` below.

  Anybody can send a request here, so what it says is checked: a page this site has,
  the name of another site, and a number. Nothing else gets through.
*/

import { SITE_DOMAIN } from "./site";

const MOST_BYTES = 1_000;
/** For each copy of the site that runs: a flood stops here, and not in the reports. */
const MOST_A_MINUTE = 1_000;

let minute = 0;
let counted = 0;

interface Report {
  client_id: string;
  events: { name: "page_view"; params: Record<string, string | number> }[];
}

/** What Google is told about a page, or null when the request isn't one to count. */
export function report(text: string, pages: ReadonlySet<string>): Report | null {
  if (text.length > MOST_BYTES) return null;
  let said: { page?: unknown; from?: unknown; visit?: unknown } | null;
  try {
    said = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof said?.page !== "string" || !pages.has(said.page)) return null;
  if (typeof said.visit !== "number" || !Number.isInteger(said.visit) || said.visit < 1 || said.visit >= 2 ** 31) return null;
  const from = typeof said.from === "string" && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(said.from) && said.from.length <= 90 ? said.from : "";
  const params: Record<string, string | number> = {
    page_location: `https://${SITE_DOMAIN}${said.page}`,
    session_id: String(said.visit),
    engagement_time_msec: 1,
    counted: "without cookies",
  };
  if (from) params.page_referrer = `https://${from}/`;
  return { client_id: `${said.visit}.${said.visit}`, events: [{ name: "page_view", params }] };
}

/** Counts a request's page. Without both settings (a copy of the site, a laptop), nothing is sent. */
export async function count(req: Request, pages: ReadonlySet<string>, property: string | undefined, secret: string | undefined, now = Date.now()): Promise<boolean> {
  if (!property || !secret || req.headers.get("origin") !== `https://${SITE_DOMAIN}`) return false;
  if (/bot|crawl|spider|headless|preview/i.test(req.headers.get("user-agent") ?? "bot")) return false;
  if (Number(req.headers.get("content-length") ?? MOST_BYTES + 1) > MOST_BYTES) return false;
  const body = report(await req.text(), pages);
  if (!body) return false;
  const this_minute = Math.floor(now / 60_000);
  if (this_minute !== minute) [minute, counted] = [this_minute, 0];
  if (++counted > MOST_A_MINUTE) return false;
  try {
    await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(property)}&api_secret=${encodeURIComponent(secret)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(3_000),
    });
    return true;
  } catch {
    return false; // A page not counted is nobody's problem.
  }
}
