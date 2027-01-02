import type { Metadata } from "next";

import { PageHero } from "@/components/home/kit";
import { StatisticsChoice } from "@/components/statistics";
import { ANALYTICS_ID } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site counts, what it never counts, and how to turn it off.",
};

// What the settings (.env) have on.
const counts = Boolean(ANALYTICS_ID);
const times = Boolean(process.env.VERCEL);

export default function PrivacyPage() {
  return (
    <main id="main" className="home">
      <PageHero
        eyebrow="Project"
        title="Privacy"
        lede={
          counts
            ? "We count visits to learn what people look for here. We don't ask who you are, we sell nothing, and you can turn it off."
            : "This site doesn't follow the people who read it."
        }
      />
      <div className="home-wrap home-reading">
        <article className="prose-binx max-w-[74ch]">
          {counts && <StatisticsChoice />}

          {(counts || times) && <h2>What we count</h2>}
          {counts && (<>
          <p>We see:</p>
          <ul>
            <li>which pages are opened, for how long, and whether they&apos;re read to the end;</li>
            <li>the country, the region and the city, guessed from your internet address, and often only near;</li>
            <li>the site that led you here, if any;</li>
            <li>the kind of browser and device, and its language;</li>
            <li>
              that the install command was copied, a download or a link to another site was used, or a program was run in the playground. Not which
              program.
            </li>
          </ul>
          <p>
            We count with Google Analytics: your browser sends this to Google, which processes it for us, also outside your country. Like any site your browser talks to, Google receives
            your internet address with it; we never see it. Two cookies, whose names begin with <code>_ga</code>, stay in your browser for up to two
            years, to tell a new visitor from one who comes back. Google says more about it in{" "}
            <a href="https://policies.google.com/technologies/partner-sites">how it uses information from sites</a>.
          </p>
          </>)}
          {times && (<p>
            Vercel, the company that hosts this site, also measures how fast pages load{counts && ", and counts the pages that are opened"}. It notes the page, the
            kind of browser, device and connection, the site that led you here, and the country and city. It uses no cookies, and doesn&apos;t note who you are: what
            tells one visitor from another changes every day.
          </p>)}

          <h2>Your dot on the map</h2>
          <p>
            The company that hosts this site tells us the city that your connection seems to come from, and we put a dot there on a map of the places people
            visit from, for everybody to see. We keep the city&apos;s name, its country, roughly where it is, and how many times the site was opened from
            there. Nothing says who was there or when. {counts && <>If you turn the counting off, your city isn&apos;t added or counted.</>}
          </p>

          <h2>What we never count</h2>
          <ul>
            <li>Your name or your email: this site has no accounts, and never asks for them.</li>
            <li>Your code: neither what you write in the playground, nor the code in a link you share.</li>
            <li>What you type to search the docs.</li>
            <li>Anything for advertising: that part is switched off.</li>
          </ul>

          {counts && (<>
          <h2>Turning it off</h2>
          <p>
            The button above does it, whenever you like: the cookies are removed, Google&apos;s script is gone, and the site works as before. If your browser
            asks sites not to track you (Global Privacy Control), it&apos;s off from the start. You don&apos;t have to take our word for any of this: the
            site&apos;s code is public, and <a href="https://github.com/binx-lang/site/blob/main/src/lib/statistics.ts">this is the part that counts</a>.
          </p>
          </>)}

          <h2>What stays in your browser</h2>
          <p>
            {counts ? "Your answer, the theme" : "The theme"} you chose, your last searches, and what Binx remembers of you on <a href="/cat">his page</a>.
            None of it is sent to us.
          </p>
        </article>
      </div>
    </main>
  );
}
