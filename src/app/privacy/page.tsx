import type { Metadata } from "next";

import { PageHero } from "@/components/home/kit";
import { StatisticsChoice } from "@/components/statistics";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this site counts when you let it, and how to change your answer.",
};

export default function PrivacyPage() {
  return (
    <main id="main" className="home">
      <PageHero
        eyebrow="Project"
        title="Privacy"
        lede="You can read everything here without being counted. If you say yes, we learn which pages help, and nothing more."
      />
      <div className="home-wrap home-reading">
        <article className="prose-binx max-w-[74ch]">
          <StatisticsChoice />

          <h2>What is counted</h2>
          <p>
            Only after your yes, this site loads Google Analytics, through Google Tag Manager. It tells us, for each visit, which pages were opened, how
            they were reached, whether they were read to the end, and which files and links to other sites were used. It also tells us the kind of
            browser and device, its language, and roughly where in the world it is.
          </p>

          <h2>What isn&apos;t</h2>
          <ul>
            <li>The code you write in the playground. A link that shares code isn&apos;t counted either, because the code is part of its address.</li>
            <li>What you type to search the docs.</li>
            <li>Anything for advertising: that part is switched off.</li>
          </ul>

          <h2>Where it goes</h2>
          <p>
            To Google, which processes it for us, also outside your country. It keeps two cookies in your browser, whose names begin with <code>_ga</code>
            , for up to two years, to tell a new visitor from one who comes back. Google says more about it in{" "}
            <a href="https://policies.google.com/technologies/partner-sites">how it uses information from sites</a>.
          </p>

          <h2>Changing your mind</h2>
          <p>
            The button above asks you again, whenever you like. With a no, the cookies are removed and nothing more is sent. If your browser asks sites not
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
