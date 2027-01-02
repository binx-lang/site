import type { Metadata } from "next";

import { PageHero } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { PlacesMap } from "@/components/places-map";
import { landPath } from "@/lib/places";
import { everyPlace } from "@/lib/places-db";

export const metadata: Metadata = { title: "Places", description: "The cities that people visited BinX from.", robots: { index: false } };

// The list as it is when somebody opens the page, not when the site was built.
export const dynamic = "force-dynamic";

export default async function PlacesPage() {
  return (
    <main id="main" className="home">
      <HomeMotion />
      <PageHero eyebrow="Places" title="Hello, world." lede="Every dot is a city that somebody visited us from. Yours lights up when you arrive." />
      <div className="home-wrap pb-24">
        <PlacesMap land={landPath()} first={await everyPlace()} />
      </div>
    </main>
  );
}
