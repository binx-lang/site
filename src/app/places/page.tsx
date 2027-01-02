import type { Metadata } from "next";

import { PageHero } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { PlacesMap } from "@/components/places-map";
import { countries, landPath, places } from "@/lib/places";

export const metadata: Metadata = { title: "Places", description: "The cities that people visited BinX from.", robots: { index: false } };

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function PlacesPage() {
  return (
    <main id="main" className="home">
      <HomeMotion />
      <PageHero eyebrow="Places" title="Hello, world." lede="Every dot is a city that somebody visited us from. Yours lights up when you arrive." />
      <div className="home-wrap pb-24">
        <PlacesMap land={landPath()} list={places} />
        <p className="text-muted-foreground mx-auto mt-8 max-w-2xl text-center text-sm">
          {count(places.length, "city", "cities")} in {count(countries(), "country", "countries")} so far. We add new ones now and then. Your own dot is guessed
          from your connection, so it may be a town away. Only you see it, and we don&apos;t keep it.
        </p>
      </div>
    </main>
  );
}
