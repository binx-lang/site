/*
  Counting visits with Google Analytics, through the Google Tag Manager container
  below. Nothing of Google's loads, and nothing is sent, before a visitor says yes;
  the answer stays in their own browser. A browser that asks sites not to track
  (Global Privacy Control) is a no.
*/

import { SITE_DOMAIN } from "./site";

const CONTAINER = "GTM-P3Z2L4SL";
const KEPT = "binx-statistics";

/** "ask": not answered yet. */
export type Choice = "yes" | "no" | "ask";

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

/** What the visitor chose. Storage can be closed (private windows): then, no. */
export function choice(): Choice {
  try {
    const kept = localStorage.getItem(KEPT);
    if (kept === "yes" || kept === "no") return kept;
    return (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl ? "no" : "ask";
  } catch {
    return "no";
  }
}

/** Is the question on the screen? */
export const isAsking = () => asking || choice() === "ask";

/** Shows the question again, from the footer. */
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
  if (answer === "no" && before === "yes") {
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

/** Loads Google's script, once, and only on the public site: our own visits while
    we work on it aren't counted. */
export function start() {
  if (location.hostname !== SITE_DOMAIN || window.dataLayer) return;
  // A shared playground link has the code in its address, which is nobody else's
  // business.
  if (location.hash.startsWith("#code=")) return;
  const data: unknown[] = (window.dataLayer = []);
  // Google's script reads the `arguments` object itself, not a list.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function gtag(..._: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    data.push(arguments);
  }
  // Statistics, and never advertising.
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${CONTAINER}`;
  document.head.append(script);
}
