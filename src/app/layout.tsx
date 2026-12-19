import type { Metadata } from "next";
import localFont from "next/font/local";

import { CommandPalette } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { paletteIndex } from "@/lib/palette-index";

import "./globals.css";

// Self-hosted variable fonts (OFL licences beside them), as in the shipmentinsight web app.
const jakarta = localFont({ src: "./fonts/PlusJakartaSans-latin.woff2", variable: "--font-sans", weight: "200 800", display: "swap" });
const geistMono = localFont({ src: "./fonts/GeistMono-latin.woff2", variable: "--font-geist-mono", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  // The public address: links shared from the site (previews, canonical
  // addresses) point here, whichever server renders the page.
  metadataBase: new URL("https://binx-lang.org"),
  title: { default: "BinX: simple, safe and fast", template: "%s · BinX" },
  description:
    "BinX is a simple, readable programming language that compiles to native code and runs millions of lightweight processes. No garbage collector, no null, no data races.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const index = await paletteIndex();
  return (
    <html lang="en" suppressHydrationWarning className={`${jakarta.variable} ${geistMono.variable}`}>
      {/* Extensions (spell checkers) add attributes to <body> before React loads. */}
      <body className="flex min-h-svh flex-col font-sans" suppressHydrationWarning>
        <ThemeProvider>
          <CommandPalette index={index}>
            <SiteHeader />
            <div className="flex flex-1 flex-col">{children}</div>
            <SiteFooter />
          </CommandPalette>
        </ThemeProvider>
      </body>
    </html>
  );
}
