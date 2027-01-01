import type { Metadata } from "next";

import { PageHero } from "@/components/home/kit";
import { StatisticsChoice } from "@/components/statistics";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site counts, what it asks you first, and how to change your answer.",
};

export default function PrivacyPage() {
  return (
    <main id="main" className="home">
      <PageHero
        eyebrow="Project"
        title="Privacy"
        lede="We count which pages are opened, without knowing who opened them. Anything more, we ask you first."
      />
      <div className="home-wrap home-reading">
        <article className="prose-binx max-w-[74ch]">
          <StatisticsChoice />

          <h2>What we always count</h2>
          <p>
            That a page was opened, and the name of the site that led to it, if any. Your browser says so to this site, and this site says so to Google
            Analytics, so Google doesn&apos;t get your address, your browser or a cookie from it. Nothing is kept in your browser for it, and a page you
            load again is counted as another visit.
          </p>

          <p>
            We also measure how fast pages load, with Vercel, the company that hosts this site. It notes the page, the kind of browser, device and connection,
            and the country, and not who you are: what tells one visitor from another changes every day.
          </p>

          <h2>What we ask you first</h2>
          <p>
            With a yes, this site loads Google Analytics in your browser, through Google Tag Manager. It shows us how a visit goes: which pages follow one
            another, whether they were read to the end, and which files and links to other sites were used. It also tells us the kind of browser and device,
            its language, and roughly where in the world it is.
          </p>
          <p>
            This goes to Google, which processes it for us, also outside your country. It keeps two cookies in your browser, whose names begin with{" "}
            <code>_ga</code>, for up to two years, to tell a new visitor from one who comes back. Google says more about it in{" "}
            <a href="https://policies.google.com/technologies/partner-sites">how it uses information from sites</a>.
          </p>

          <h2>What we never count</h2>
          <ul>
            <li>Your code. The playground&apos;s page is counted like any other, but never what you write in it, or the code in a link you share.</li>
            <li>What you type to search the docs.</li>
            <li>Anything for advertising: that part is switched off.</li>
          </ul>

          <h2>Changing your mind</h2>
          <p>
            The button above asks you again, whenever you like. With a no, the cookies are removed and Google&apos;s script is gone. If your browser asks sites not
            to track you (Global Privacy Control), that is a no from the start.
          </p>
          <p>
            Your answer stays in your browser, as do the theme you chose, your last searches and what Binx remembers of you on <a href="/cat">his page</a>.
            This site has no accounts and asks for no name or email.
          </p>
        </article>
      </div>
    </main>
  );
}
