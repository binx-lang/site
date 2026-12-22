"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";

import { usePalette } from "@/components/command-palette";
import { Logo } from "@/components/logo";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { HEADER_SECTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The header's menu on small screens: a button whose two lines turn into an
 * X, opening a full-screen panel with the main pages in large type, search
 * and the theme. A modal dialog, so focus stays inside, Escape closes it and
 * the page behind doesn't scroll. It closes on a link, and by itself when the
 * route changes: it is open only on the page it was opened on.
 */
export function MobileMenu() {
  const pathname = usePathname();
  const palette = usePalette();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (o: boolean) => setOpenOn(o ? pathname : null);
  // Search closes the menu first, then opens the palette, so the menu
  // doesn't hand focus back to its button over the palette.
  const toSearch = useRef(false);

  // The page behind stays still while the menu is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const was = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = was;
    };
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label="Menu" className="site-menu-button md:hidden">
        <MenuLines />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="site-menu md:hidden"
          onCloseAutoFocus={(e) => {
            if (!toSearch.current) return;
            toSearch.current = false;
            e.preventDefault();
            palette.open();
          }}
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="mx-auto flex h-14 w-full items-center px-(--page-pad)">
            <Link href="/" aria-label="BinX home" className="flex items-center" onClick={() => setOpen(false)}>
              <Logo className="text-lg" />
            </Link>
            <Dialog.Close aria-label="Close the menu" className="site-menu-button ms-auto" data-open="">
              <MenuLines />
            </Dialog.Close>
          </div>

          <nav aria-label="Main" className="site-menu-links">
            {[{ href: "/", title: "Home" }, ...HEADER_SECTIONS].map((s, i) => {
              const active = s.href === "/" ? pathname === "/" : pathname === s.href || pathname.startsWith(`${s.href}/`);
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  style={{ "--i": i } as React.CSSProperties}
                  className={cn(active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {s.title}
                </Link>
              );
            })}
          </nav>

          <div className="site-menu-foot">
            <button
              type="button"
              onClick={() => {
                toSearch.current = true;
                setOpen(false);
              }}
              className="text-muted-foreground hover:text-foreground flex h-11 items-center gap-2 rounded-lg border px-3 text-base transition-colors"
            >
              <Search className="size-4" />
              Search
            </button>
            <ThemeSwitcher className="w-full [&>button]:h-9" />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Two lines; inside the open panel (data-open on the button) they cross into an X.
function MenuLines() {
  return (
    <span className="site-menu-lines" aria-hidden="true">
      <span />
      <span />
    </span>
  );
}
