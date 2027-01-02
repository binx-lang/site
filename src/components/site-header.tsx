"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { usePalette } from "@/components/command-palette";
import { GitHubMark } from "@/components/github-mark";
import { Logo } from "@/components/logo";
import { MobileMenu } from "@/components/mobile-menu";
import { PlacesLink } from "@/components/places-link";
import { ThemeMenu } from "@/components/theme-menu";
import { HEADER_SECTIONS, REPOSITORY } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const palette = usePalette();
  return (
    <header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center gap-6 px-(--page-pad)">
        <Link
          href="/"
          aria-label="BinX home"
          className="flex items-center"
          onClick={(e) => {
            // Already home: glide back to the top instead of doing nothing.
            if (pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
          }}
        >
          <Logo className="text-lg" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {HEADER_SECTIONS.map((s) => {
            const active = pathname === s.href || pathname.startsWith(`${s.href}/`);
            return (
              <Link
                key={s.href}
                href={s.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm transition-colors",
                  active ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s.title}
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex items-center gap-1">
          <PlacesLink />
          <button
            type="button"
            onClick={palette.open}
            aria-label="Search"
            aria-keyshortcuts="/ Meta+K Control+K"
            className="text-muted-foreground hover:text-foreground hover:bg-muted/60 flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition-colors sm:w-56 md:w-auto lg:w-56"
          >
            <Search className="size-4" />
            {/* Icon only from md to lg, where the nav needs the room. */}
            <span className="hidden sm:inline md:hidden lg:inline">Search…</span>
            <span className="ms-auto hidden items-center gap-1 sm:flex md:hidden lg:flex" aria-hidden="true">
              <kbd className="rounded border px-1.5 font-mono text-[10px]">/</kbd>
              <kbd className="rounded border px-1.5 font-mono text-[10px]">⌘K</kbd>
            </span>
          </button>
          <a
            href={REPOSITORY}
            target="_blank"
            rel="noreferrer"
            aria-label="BinX on GitHub: read the code, give it a star (opens in a new tab)"
            title="BinX on GitHub"
            className="text-muted-foreground hover:text-foreground hover:bg-muted/60 flex size-9 items-center justify-center rounded-lg transition-colors"
          >
            <GitHubMark className="size-[1.15rem]" />
          </a>
          <ThemeMenu className="hidden md:flex" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
