import Link from "next/link";

import { Logo } from "@/components/logo";
import { SECTIONS } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t print:hidden">
      <div className="text-muted-foreground mx-auto flex w-full max-w-[90rem] flex-col gap-6 px-(--page-pad) py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Logo className="text-foreground" />
          <span>Joyful to write. Fast on small machines.</span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {SECTIONS.map((s) => (
            <Link key={s.href} href={s.href} className="hover:text-foreground">
              {s.title}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
