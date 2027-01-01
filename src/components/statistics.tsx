"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

import { askAgain, choice, choose, isAsking, start, subscribe } from "@/lib/statistics";

const button = "hover:bg-accent flex-1 cursor-pointer rounded-sm border px-3 py-2 text-sm font-medium transition-colors";

/** Asks once whether a visit may be counted. Both answers weigh the same, and the
    page works as usual without one. */
export function Statistics() {
  const chosen = useSyncExternalStore(subscribe, choice, () => "no" as const);
  const asking = useSyncExternalStore(subscribe, isAsking, () => false);

  useEffect(() => {
    if (chosen === "yes") start();
  }, [chosen]);

  if (!asking) return null;
  return (
    <section
      aria-label="Statistics"
      className="bg-popover text-popover-foreground fixed inset-x-3 bottom-3 z-40 rounded-lg border p-4 shadow-lg sm:left-auto sm:w-[22rem] print:hidden"
    >
      <p className="font-medium">May we count your visit?</p>
      <p className="text-muted-foreground mt-1 text-sm">
        It shows us which pages help, and which don&apos;t. We use Google Analytics, never for ads, and nothing loads unless you say yes.{" "}
        <Link href="/privacy" className="text-foreground underline underline-offset-2">
          What is counted
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" className={button} onClick={() => choose("no")}>
          No, thanks
        </button>
        <button type="button" className={button} onClick={() => choose("yes")}>
          Yes, count me
        </button>
      </div>
    </section>
  );
}

/** What was chosen, and the way to change it: on the privacy page. */
export function StatisticsChoice() {
  const chosen = useSyncExternalStore(subscribe, choice, () => "ask" as const);
  const now = { yes: "Your visits are counted.", no: "Your visits aren't counted.", ask: "You haven't answered yet, so your visits aren't counted." }[chosen];
  return (
    <p className="flex flex-wrap items-center gap-3">
      <strong>{now}</strong>
      <button type="button" className="hover:bg-accent cursor-pointer rounded-sm border px-3 py-1.5 text-sm font-medium transition-colors" onClick={askAgain}>
        Change my answer
      </button>
    </p>
  );
}
