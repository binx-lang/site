/** A page's address for statistics: without what comes after `#`, which in a shared
    playground link is the code, and without what comes after `?`, but for the names of
    the campaign that a link belongs to (utm_source and the like). */
export function plainAddress(url: string) {
  const [page, ...rest] = url.split("#")[0].split("?");
  const kept = [...new URLSearchParams(rest.join("?"))].filter(([name]) => /^utm_[a-z]+$/.test(name));
  return kept.length ? `${page}?${new URLSearchParams(kept)}` : page;
}
