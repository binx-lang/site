"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The footer's links, the page you're on marked like the header marks it. */
export function FooterLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
      {SECTIONS.map((s) => {
        const active = pathname === s.href || pathname.startsWith(`${s.href}/`);
        return (
          <Link
            key={s.href}
            href={s.href}
            aria-current={active ? "page" : undefined}
            className={cn("transition-colors", active ? "text-foreground font-medium" : "hover:text-foreground")}
          >
            {s.title}
          </Link>
        );
      })}
    </nav>
  );
}
