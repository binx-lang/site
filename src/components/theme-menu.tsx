"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Popover } from "radix-ui";

import { ThemeSwitcher } from "@/components/theme-switcher";
import { ThemeToggler, type Resolved, type ThemeSelection } from "@/components/ui/theme-toggler";
import { cn } from "@/lib/utils";

const ICONS = { light: Sun, dark: Moon, system: Monitor };

/** The theme in one button: it shows what's on, and opens the three choices. */
export function ThemeMenu({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <ThemeToggler theme={theme as ThemeSelection | undefined} resolvedTheme={resolvedTheme as Resolved | undefined} setTheme={setTheme}>
      {({ effective }) => {
        const Icon = ICONS[effective];
        return (
          <Popover.Root>
            <Popover.Trigger
              aria-label="Theme"
              title="Theme"
              className={cn(
                "text-muted-foreground hover:text-foreground hover:bg-muted/60 data-[state=open]:bg-muted data-[state=open]:text-foreground size-9 cursor-pointer items-center justify-center rounded-lg transition-colors",
                className,
              )}
            >
              <Icon className="size-[1.15rem]" />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content align="end" sideOffset={8} className="theme-menu bg-popover text-popover-foreground z-50 w-52 rounded-xl border p-3 shadow-lg outline-none">
                <p className="text-muted-foreground mb-2 px-0.5 text-xs font-medium">Theme</p>
                <ThemeSwitcher />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        );
      }}
    </ThemeToggler>
  );
}
