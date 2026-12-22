import Link from "next/link";

import { CountUp } from "@/components/home/count-up";
import { Replay } from "@/components/home/replay";
import { LogoMark } from "@/components/logo";

/*
  The pieces every page is built from, the home page first. The look is in
  globals.css (the `home-*` classes and the `--page-*` sizes), so a page made
  of these can't drift from the others in width, type or spacing.
*/

// Plus Jakarta's bold full stop and comma sit far from the letter before
// them at display sizes: pull each in a little.
export function stop(text: string) {
  return text.split(/([.,])/).map((part, i) =>
    part === "." || part === "," ? (
      <span key={i} className="home-stop">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * The top of a page: a small line above, the title at display size, a
 * sentence under it and the page's buttons, entering one after the other.
 * `children` goes under it all (a photo, a terminal).
 */
export function PageHero({
  eyebrow,
  title,
  lede,
  actions,
  children,
  id = "page-title",
}: {
  eyebrow: string;
  title: string;
  lede: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  id?: string;
}) {
  return (
    <section className="home-page-hero" aria-labelledby={id}>
      <div className="home-wrap text-center">
        <p
          className="home-launch home-in"
          style={{ "--d": "0ms" } as React.CSSProperties}
        >
          {eyebrow}
        </p>
        <h1
          id={id}
          className="home-display home-in"
          style={{ "--d": "80ms" } as React.CSSProperties}
        >
          {stop(title)}
        </h1>
        <p
          className="home-lede home-in mx-auto"
          style={{ "--d": "180ms" } as React.CSSProperties}
        >
          {lede}
        </p>
        {actions && (
          <div
            className="home-in mt-10 flex flex-wrap justify-center gap-3"
            style={{ "--d": "260ms" } as React.CSSProperties}
          >
            {actions}
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

/**
 * A guide worth more than a link: a wide card with the cat, words and a
 * button, at the end of a section. `href` may leave the site (mailto:, https:).
 */
export function Banner({
  title,
  text,
  href,
  action,
}: {
  title: string;
  text: React.ReactNode;
  href: string;
  action: React.ReactNode;
}) {
  const outside = !href.startsWith("/");
  return (
    <aside className="home-banner" data-reveal="">
      <LogoMark className="home-banner-mark" playful={false} />
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      {outside ? (
        <a href={href} className="home-button home-button-primary">
          {action}
        </a>
      ) : (
        <Link href={href} className="home-button home-button-primary">
          {action}
        </Link>
      )}
    </aside>
  );
}

/**
 * Benchmark rows: name, bar, value, note. Values sit in their own column,
 * right-aligned in tabular figures, so digits and decimal points line up.
 * `log` draws the bars on a logarithmic scale (for a range like 0.26 s to
 * 48.7 s, where a straight scale would leave the fast ones invisible).
 */
export function Bars({
  rows,
  max,
  format,
  small,
  log,
}: {
  rows: [string, number, string][];
  max: number;
  format: (v: number) => string;
  small?: boolean;
  log?: boolean;
}) {
  const min = Math.min(...rows.map((r) => r[1]));
  const width = (v: number) =>
    log
      ? (Math.log10((v / min) * 10) / Math.log10((max / min) * 10)) * 100
      : (v / max) * 100;
  // Times in seconds run like a stopwatch: each bar takes as long as its own time.
  const timed = format(1).endsWith(" s");
  return (
    <div className="home-bars-wrap">
      <Replay />
      <ul className={small ? "home-bars home-bars-small" : "home-bars"}>
        {rows.map(([name, value, note], i) => (
          // Two rows can share a name (BinX's default and tuned builds).
          <li
            key={`${i}-${name}`}
            className={name.startsWith("BinX") ? "is-binx" : undefined}
            style={
              {
                "--bar-i": i,
                ...(timed ? { "--bar-dur": `${value}s` } : {}),
              } as React.CSSProperties
            }
            data-timed={timed ? "" : undefined}
          >
            <span className="home-bar-name">
              {name}
              {/* On a phone the note goes under the name. Non-breaking hyphens keep --unchecked whole. */}
              <span className="home-bar-note-under">
                {note.replaceAll("-", "\u2011")}
              </span>
            </span>
            <span className="home-bar-track" aria-hidden="true">
              <span style={{ width: `${Math.max(2, width(value))}%` }} />
            </span>
            <span className="home-bar-value">
              <CountUp
                text={format(value)}
                stopwatch={timed}
                ms={timed ? value * 1000 : undefined}
              />
            </span>
            <span className="home-bar-note">
              {note.replaceAll("-", "\u2011")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
