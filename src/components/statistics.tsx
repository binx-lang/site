"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { askAgain, choice, choose, isAsking, start, subscribe } from "@/lib/statistics";

const CODE = "https://github.com/binx-lang/site/blob/main/src/lib/statistics.ts";
const button = "hover:bg-accent flex-1 cursor-pointer rounded-sm border px-3 py-2 text-sm font-medium transition-colors";
const link = "text-foreground underline underline-offset-2";

/** Says, once, that visits are counted, and lets people turn it off. */
export function Statistics({ titles }: { titles: Record<string, string> }) {
  const chosen = useSyncExternalStore(subscribe, choice, () => "no" as const);
  const asking = useSyncExternalStore(subscribe, isAsking, () => false);
  const page = usePathname();

  useEffect(() => {
    // Asked here, and not read from `chosen`, which is a "no" until the page is ready.
    if (choice() !== "no") start(titles);
  }, [chosen, page, titles]);

  if (!asking) return null;
  return (
    <section
      aria-label="Statistics"
      className="bg-popover text-popover-foreground fixed inset-x-3 bottom-3 z-40 rounded-lg border p-4 shadow-lg sm:left-auto sm:w-[22rem] print:hidden"
    >
      <p className="font-medium">Helping us make this site better</p>
      <p className="text-muted-foreground mt-1 text-sm">
        We count visits to learn what people look for here. Only the basics: no names, no emails, no ads, and nothing is sold. You can see{" "}
        <Link href="/privacy" className={link}>
          what we count
        </Link>
        , and{" "}
        <a href={CODE} target="_blank" rel="noreferrer" className={link}>
          the code that does it
        </a>
        .
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" className={button} onClick={() => choose("no")}>
          Turn it off
        </button>
        <button type="button" className={button} onClick={() => choose("yes")}>
          Sounds good
        </button>
      </div>
    </section>
  );
}

/** Whether this browser's visits are counted, and the way to change it: on the privacy page. */
export function StatisticsChoice() {
  const chosen = useSyncExternalStore(subscribe, choice, () => "told" as const);
  return (
    <p className="flex flex-wrap items-center gap-3">
      <strong>{chosen === "no" ? "Your visits aren't counted." : "Your visits are counted."}</strong>
      <button type="button" className="hover:bg-accent cursor-pointer rounded-sm border px-3 py-1.5 text-sm font-medium transition-colors" onClick={askAgain}>
        Change it
      </button>
    </p>
  );
}
