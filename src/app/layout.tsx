import type { Metadata } from "next";
import localFont from "next/font/local";

import { CommandPalette } from "@/components/command-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Speed } from "@/components/speed";
import { Visits } from "@/components/visits";
import { Statistics } from "@/components/statistics";
import { ThemeProvider } from "@/components/theme-provider";
import { HOME_TITLE, pageTitles, TITLE_END } from "@/lib/page-titles";
import { paletteIndex } from "@/lib/palette-index";
import { SHARE_IMAGE } from "@/lib/share";

import "./globals.css";

// Self-hosted variable fonts (OFL licences beside them), as in the shipmentinsight web app.
const jakarta = localFont({ src: "./fonts/PlusJakartaSans-latin.woff2", variable: "--font-sans", weight: "200 800", display: "swap" });
const geistMono = localFont({ src: "./fonts/GeistMono-latin.woff2", variable: "--font-geist-mono", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  // The public address: links shared from the site (previews, canonical
  // addresses) point here, whichever server renders the page.
  metadataBase: new URL("https://binx-lang.org"),
  title: { default: HOME_TITLE, template: `%s${TITLE_END}` },
  description:
    "BinX is a language that's a pleasure to write, with the power to run millions of processes in very little memory. No garbage collector, no null, and one small file to deploy.",
  // What other apps show when somebody shares a link: each page's own title and
  // description, with this picture (scripts/share-images.mjs makes it).
  openGraph: { type: "website", siteName: "BinX", locale: "en", url: "./", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [index, titles] = await Promise.all([paletteIndex(), pageTitles()]);
  return (
    <html lang="en" suppressHydrationWarning className={`${jakarta.variable} ${geistMono.variable}`}>
      <head>
        {/* For AI assistants: how to write BinX that compiles (see /llms.txt). */}
        <link rel="alternate" type="text/plain" title="BinX for AI assistants" href="/llms.txt" />
      </head>
      {/* Extensions (spell checkers) add attributes to <body> before React loads. */}
      <body className="flex min-h-svh flex-col font-sans" suppressHydrationWarning>
        <ThemeProvider>
          <CommandPalette index={index}>
            <SiteHeader />
            <div className="flex flex-1 flex-col">{children}</div>
            <SiteFooter />
            <Statistics titles={titles} />
            {/* Only where Vercel builds the site: elsewhere its script isn't there. */}
            {process.env.VERCEL && (
              <>
                <Speed />
                <Visits />
              </>
            )}
          </CommandPalette>
        </ThemeProvider>
      </body>
    </html>
  );
}
