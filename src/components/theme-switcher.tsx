"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { ThemeToggler, type Resolved, type ThemeSelection } from "@/components/ui/theme-toggler";
import { cn } from "@/lib/utils";

const MODES: { value: ThemeSelection; label: string; Icon: LucideIcon }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

/**
 * Light, dark and system side by side, the active one raised. Each switch
 * wipes the page over to the new theme (ThemeToggler).
 */
export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <ThemeToggler theme={theme as ThemeSelection | undefined} resolvedTheme={resolvedTheme as Resolved | undefined} setTheme={setTheme}>
      {({ effective, toggleTheme }) => (
        <div role="group" aria-label="Theme" className={cn("bg-muted flex items-center gap-1 rounded-lg p-1", className)}>
          {MODES.map(({ value, label, Icon }) => {
            const active = effective === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                aria-label={label}
                title={label}
                onClick={() => toggleTheme(value)}
                className={cn(
                  "focus-visible:ring-ring flex h-8 flex-1 items-center justify-center rounded-md px-2 transition-colors outline-none focus-visible:ring-2",
                  active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
              </button>
            );
          })}
        </div>
      )}
    </ThemeToggler>
  );
}
