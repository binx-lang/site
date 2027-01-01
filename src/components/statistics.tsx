"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { askAgain, choice, choose, isAsking, start, subscribe, tell } from "@/lib/statistics";

const button = "hover:bg-accent flex-1 cursor-pointer rounded-sm border px-3 py-2 text-sm font-medium transition-colors";

/** Asks once whether we may see how a visit goes. Both answers weigh the same, and
    the page works as usual without one. */
export function Statistics() {
  const chosen = useSyncExternalStore(subscribe, choice, () => "no" as const);
  const asking = useSyncExternalStore(subscribe, isAsking, () => false);

  const page = usePathname();

  useEffect(() => {
    // Asked here, and not read from `chosen`, which is a "no" until the page is ready.
    if (choice() === "yes") start();
    else tell(page);
  }, [chosen, page]);

  if (!asking) return null;
  return (
    <section
      aria-label="Statistics"
      className="bg-popover text-popover-foreground fixed inset-x-3 bottom-3 z-40 rounded-lg border p-4 shadow-lg sm:left-auto sm:w-[22rem] print:hidden"
    >
      <p className="font-medium">May we see how your visit goes?</p>
      <p className="text-muted-foreground mt-1 text-sm">
        Pages are counted with the city they were opened in, and not who you are. With a yes, Google Analytics also shows us the way from one page to the next. Never for ads.{" "}
        <Link href="/privacy" className="text-foreground underline underline-offset-2">
          More about it
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" className={button} onClick={() => choose("no")}>
          No, thanks
        </button>
        <button type="button" className={button} onClick={() => choose("yes")}>
          Yes, you may
        </button>
      </div>
    </section>
  );
}

/** What was chosen, and the way to change it: on the privacy page. */
export function StatisticsChoice() {
  const chosen = useSyncExternalStore(subscribe, choice, () => "ask" as const);
  const now = { yes: "You said yes: we see how your visits go.", no: "You said no: we only count pages, without knowing who opened them.", ask: "You haven't answered yet: we only count pages, without knowing who opened them." }[chosen];
  return (
    <p className="flex flex-wrap items-center gap-3">
      <strong>{now}</strong>
      <button type="button" className="hover:bg-accent cursor-pointer rounded-sm border px-3 py-1.5 text-sm font-medium transition-colors" onClick={askAgain}>
        Change my answer
      </button>
    </p>
  );
}
