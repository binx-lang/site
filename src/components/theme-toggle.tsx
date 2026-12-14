"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

/** Cycles light → dark → system. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // false while rendering on the server, true in the browser (the theme is only known there).
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = !mounted ? Monitor : theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${mounted ? theme : "system"}. Switch to ${next}`}
      title={`Theme: ${mounted ? theme : "system"}`}
      className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-9 items-center justify-center rounded-lg transition-colors"
    >
      <Icon className="size-4" />
    </button>
  );
}
