"use client";

import { useEffect } from "react";

const HINT = "Scroll sideways for more →";

/**
 * Says so above every docs table wider than the page, until it has been
 * scrolled to its end: a table's hidden columns are otherwise easy to miss.
 * The shade on its edge comes from globals.css.
 */
export function TableHints() {
  useEffect(() => {
    const tables = [...document.querySelectorAll<HTMLTableElement>(".prose-binx table")];
    const cleanups: (() => void)[] = [];

    for (const table of tables) {
      const hint = document.createElement("p");
      hint.className = "table-hint";
      hint.textContent = HINT;
      hint.setAttribute("aria-hidden", "true");
      table.before(hint);

      const update = () => {
        const more = table.scrollWidth - table.clientWidth - table.scrollLeft > 2;
        hint.style.visibility = more ? "visible" : "hidden";
        hint.style.display = table.scrollWidth > table.clientWidth + 2 ? "" : "none";
      };
      update();
      table.addEventListener("scroll", update, { passive: true });
      const resize = new ResizeObserver(update);
      resize.observe(table);
      cleanups.push(() => {
        table.removeEventListener("scroll", update);
        resize.disconnect();
        hint.remove();
      });
    }
    return () => cleanups.forEach((c) => c());
  });

  return null;
}
