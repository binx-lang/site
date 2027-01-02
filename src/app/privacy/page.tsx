import type { Metadata } from "next";

import { PageHero } from "@/components/home/kit";
import { StatisticsChoice } from "@/components/statistics";
import { ANALYTICS_ID } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site counts, and how to turn it off.",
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
            ? "We count visits to learn what people look for here. No names, no ads, and nothing is sold."
            : "This site doesn't follow the people who read it."
        }
      />
      <div className="home-wrap home-reading">
        <article className="prose-binx max-w-[74ch]">
          {counts && <StatisticsChoice />}

          {counts && (
            <>
              <h2>What we see</h2>
              <ul>
                <li>the pages you open, for how long, and how far you read;</li>
                <li>roughly where you are (country, region and city), and the site that led you here;</li>
                <li>your kind of browser and device, and its language;</li>
                <li>that you copied the install command, followed a link to a download or another site, or ran a program in the playground.</li>
              </ul>
              <p>Never your code, or what you search for in the docs.</p>
              <p>
                We use Google Analytics. It receives your internet address, may work outside your country, and keeps two cookies in your browser for up to two
                years; turning it off removes them. <a href="https://policies.google.com/technologies/partner-sites">How Google uses this</a>, and{" "}
                <a href="https://github.com/binx-lang/site/blob/main/src/lib/statistics.ts">our code that does it</a>.
              </p>
            </>
          )}
          {times && <p>The company that hosts this site measures how fast pages load, for everybody, without cookies.</p>}

          <h2>The map</h2>
          <p>
            Each city that people visit from gets a dot on a public map, and we keep how many visits came from it. Nothing says who or when.
            {counts && " Turn the counting off, and yours isn't added."}
          </p>

          <h2>What stays in your browser</h2>
          <p>
            {counts ? "Your choice above, your theme" : "Your theme"}, your last searches, and what Binx remembers of you on <a href="/cat">his page</a>.
          </p>
        </article>
      </div>
    </main>
  );
}
