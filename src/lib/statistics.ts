/*
  Counting visits, with Google Analytics: which pages are read and for how long, the
  country and the city, the site that led here, and a few things people do (`did`).
  Never a name, an email, or anything for advertising.

  Everybody is told (components/statistics.tsx) and can turn it off; the answer stays
  in the visitor's own browser. A browser that asks sites not to track (Global
  Privacy Control) has it off from the start.
*/

import { ANALYTICS_ID } from "./settings";
import { SITE_DOMAIN } from "./site";

const KEPT = "binx-statistics";

/** "told": counted, and the notice is still on the screen. */
export type Choice = "yes" | "no" | "told";

/** What people do, beside reading. */
export type Deed = "copy_install" | "download" | "open_github" | "run_code";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const listeners = new Set<() => void>();
let asking = false;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const changed = () => listeners.forEach((f) => f());

/** What the visitor chose. Storage can be closed (private windows): a "no" couldn't
    be kept there, so it's a no. */
export function choice(): Choice {
  if (!ANALYTICS_ID) return "no";
  try {
    const kept = localStorage.getItem(KEPT);
    if (kept === "yes" || kept === "no") return kept;
    return (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ? "no" : "told";
  } catch {
    return "no";
  }
}

/** Is the notice on the screen? */
export const isAsking = () => !!ANALYTICS_ID && (asking || choice() === "told");

/** Shows the notice again, from the privacy page. */
export function askAgain() {
  asking = true;
  changed();
}

export function choose(answer: "yes" | "no") {
  const before = choice();
  try {
    localStorage.setItem(KEPT, answer);
  } catch {
    // Not kept: nothing is counted either.
  }
  asking = false;
  changed();
  if (answer === "no" && before !== "no") {
    forget();
    // The only way to take a script out of a page that has it.
    location.reload();
  }
}

/** Google Analytics' own cookies, `_ga` and `_ga_...`. */
function forget() {
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!name.startsWith("_ga")) continue;
    for (const domain of ["", `; domain=${location.hostname}`, `; domain=.${SITE_DOMAIN}`]) {
      document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
  }
}

/** A page's name in the reports: "Home", "Docs: web", "Playground". */
export function pageName(path: string): string {
  const [first, ...rest] = path.split("/").filter(Boolean).map((part) => part.replaceAll("-", " "));
  if (!first) return "Home";
  const place = first[0].toUpperCase() + first.slice(1);
  return rest.length ? `${place}: ${rest.join(", ")}` : place;
}

// Google's script reads the `arguments` object itself, not a list.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments);
}

/** Loads Google's script, once, and only on the public site: our own visits while
    we work on it aren't counted. */
export function start() {
  if (!ANALYTICS_ID || location.hostname !== SITE_DOMAIN || window.dataLayer) return;
  // A shared playground link has the code in its address, which is nobody else's
  // business.
  if (location.hash.startsWith("#code=")) return;
  window.dataLayer = [];
  // Statistics, and never advertising.
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());

  // Google's script counts a page by itself when the address changes. It has to find
  // the new page's name already there, so this looks at the address first.
  const named = () => ({ page_title: pageName(location.pathname) });
  const push = history.pushState;
  history.pushState = function (...to: Parameters<History["pushState"]>) {
    push.apply(this, to);
    gtag("set", named());
  };
  addEventListener("popstate", () => gtag("set", named()));
  gtag("set", named());
  gtag("config", ANALYTICS_ID, { ...named(), allow_google_signals: false, allow_ad_personalization_signals: false });

  document.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.("a")?.href ?? "";
    if (link.startsWith("https://github.com/binx-lang/")) did(link.includes("/releases") ? "download" : "open_github");
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;
  document.head.append(script);
}

/** Says that somebody did this. Never with what they wrote or looked for. */
export const did = (deed: Deed) => gtag("event", deed);
