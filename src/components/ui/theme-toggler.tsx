"use client";

import * as React from "react";
import { flushSync } from "react-dom";

export type ThemeSelection = "light" | "dark" | "system";
export type Resolved = "light" | "dark";
export type Direction = "btt" | "ttb" | "ltr" | "rtl";

type ChildrenRender =
  | React.ReactNode
  | ((state: { resolved: Resolved; effective: ThemeSelection; toggleTheme: (theme: ThemeSelection) => void }) => React.ReactNode);

function systemResolved(): Resolved {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function clipKeyframes(direction: Direction): [string, string] {
  switch (direction) {
    case "rtl":
      return ["inset(0 0 0 100%)", "inset(0 0 0 0)"];
    case "ttb":
      return ["inset(0 0 100% 0)", "inset(0 0 0 0)"];
    case "btt":
      return ["inset(100% 0 0 0)", "inset(0 0 0 0)"];
    case "ltr":
    default:
      return ["inset(0 100% 0 0)", "inset(0 0 0 0)"];
  }
}

// The incoming theme sharpens from this blur as it wipes in.
const BLUR_RADIUS = "6px";
const WIPE_MS = 700;

export type ThemeTogglerProps = {
  theme: ThemeSelection | undefined;
  resolvedTheme: Resolved | undefined;
  setTheme: (theme: ThemeSelection) => void;
  direction?: Direction;
  children?: ChildrenRender;
};

/**
 * Switches the theme with a gradual clip-path wipe through the View Transitions
 * API; switches at once when the API is missing or the reader prefers reduced
 * motion. The shown state is `preview ?? the real theme`: `preview` holds the
 * incoming theme only while a wipe is in flight, so the class can flip mid-wipe.
 */
export function ThemeToggler({ theme, resolvedTheme, setTheme, direction = "ltr", children }: ThemeTogglerProps) {
  const [preview, setPreview] = React.useState<null | { effective: ThemeSelection; resolved: Resolved }>(null);

  // false on the server and during hydration, true after: next-themes only
  // knows the theme in the browser, so until then render the server's state.
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const [fromClip, toClip] = clipKeyframes(direction);

  const toggleTheme = React.useCallback(
    async (next: ThemeSelection) => {
      const resolved = next === "system" ? systemResolved() : next;

      // Nothing visible changes, or we can't or shouldn't animate: switch at once.
      if ((next === "system" && resolved === resolvedTheme) || !document.startViewTransition || prefersReducedMotion()) {
        setTheme(next);
        return;
      }

      await document.startViewTransition(() => {
        flushSync(() => {
          setPreview({ effective: next, resolved });
          document.documentElement.classList.toggle("dark", resolved === "dark");
          document.documentElement.style.colorScheme = resolved;
        });
      }).ready;

      const wipe = document.documentElement.animate(
        { clipPath: [fromClip, toClip], filter: [`blur(${BLUR_RADIUS})`, "blur(0px)"] },
        { duration: WIPE_MS, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
      );

      // Commit to next-themes and drop the preview together, so the shown
      // state falls back to the (now matching) real theme without a flicker.
      void wipe.finished.finally(() => {
        setTheme(next);
        setPreview(null);
      });
    },
    [resolvedTheme, fromClip, toClip, setTheme],
  );

  const effective: ThemeSelection = mounted ? (preview?.effective ?? theme ?? "system") : "system";
  const resolved: Resolved = mounted ? (preview?.resolved ?? resolvedTheme ?? "light") : "light";

  return <>{typeof children === "function" ? children({ effective, resolved, toggleTheme }) : children}</>;
}
