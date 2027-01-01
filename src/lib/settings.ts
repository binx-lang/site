/*
  The site's settings (.env), read in one place. A name that starts with
  NEXT_PUBLIC_ is put into the pages when the site is built, so a change needs a new
  deployment; it has to be written whole, as here, for that to work.
*/

const on = (text: string | undefined) => ["on", "true", "yes", "1"].includes((text ?? "").trim().toLowerCase());

/** Are visits counted at all? */
export const STATISTICS = on(process.env.NEXT_PUBLIC_STATISTICS);

/** The site's number at Google Analytics, or "" when visits aren't counted. */
export const ANALYTICS_ID = STATISTICS ? (process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID ?? "").trim() : "";
