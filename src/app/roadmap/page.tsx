import type { Metadata } from "next";
import Image from "next/image";

import { Banner, PageHero } from "@/components/home/kit";
import { HomeMotion } from "@/components/home/motion";
import { RoadmapList } from "@/components/home/roadmap-list";
import { readRoadmap } from "@/lib/roadmap";

import autumnRoad from "../../../public/images/autumn-road.webp";

export const metadata: Metadata = { title: "Roadmap", description: "What's being built in BinX, what comes next, and what comes later." };

export default async function RoadmapPage() {
  const { stages, rest } = await readRoadmap();
  return (
    <main id="main" className="home">
      <HomeMotion />

      <PageHero
        eyebrow="Roadmap"
        title="The road ahead."
        lede="What's being built, what comes next, and what comes later. The first version, 0.1, came out in January 2027; the road goes on from there."
      >
        <figure className="home-bleed">
          <Image
            src={autumnRoad}
            alt="A road winding through a forest in autumn, red and orange maples on both sides."
            sizes="100vw"
            placeholder="blur"
            priority
          />
        </figure>
      </PageHero>

      <div className="home-wrap home-reading">
        <RoadmapList stages={stages} />
        <div className="prose-binx home-road-rest" dangerouslySetInnerHTML={{ __html: rest }} />
        <Banner
          title="Something missing?"
          text="If what you need isn't on the road yet, tell us. Ideas that come up often find their way onto it."
          href="/ideas"
          action="Share an idea"
        />
      </div>
    </main>
  );
}
