"use client";

import { useEffect } from "react";

const HINT = "Scroll sideways for more →";

/**
 * For every docs table wider than the page: a shade over each edge that
 * has more to scroll (drawn above the cells, see globals.css), and a hint
 * above it until it has been scrolled to its end. A table's hidden columns
 * are otherwise easy to miss.
 */
export function TableHints() {
  useEffect(() => {
    const tables = [...document.querySelectorAll<HTMLTableElement>(".prose-binx table")];
    const cleanups: (() => void)[] = [];

    for (const table of tables) {
      const box = document.createElement("div");
      box.className = "table-scroll";
      table.before(box);
      box.append(table);

      const hint = document.createElement("p");
      hint.className = "table-hint";
      hint.textContent = HINT;
      hint.setAttribute("aria-hidden", "true");
      box.before(hint);

      const update = () => {
        const wide = table.scrollWidth > table.clientWidth + 2;
        const left = table.scrollLeft > 2;
        const right = table.scrollWidth - table.clientWidth - table.scrollLeft > 2;
        hint.style.display = wide ? "" : "none";
        hint.style.visibility = right ? "visible" : "hidden";
        box.toggleAttribute("data-left", wide && left);
        box.toggleAttribute("data-right", wide && right);
      };
      update();
      table.addEventListener("scroll", update, { passive: true });
      const resize = new ResizeObserver(update);
      resize.observe(table);
      cleanups.push(() => {
        table.removeEventListener("scroll", update);
        resize.disconnect();
        hint.remove();
        box.before(table);
        box.remove();
      });
    }
    return () => cleanups.forEach((c) => c());
  });

  return null;
}
