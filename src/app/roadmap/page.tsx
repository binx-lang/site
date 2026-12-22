import type { Metadata } from "next";
import Image from "next/image";

import { Banner, PageHero } from "@/components/home/kit";
import { MarkdownPage } from "@/components/markdown-page";

import autumnRoad from "../../../public/images/autumn-road.webp";

export const metadata: Metadata = { title: "Roadmap", description: "What's done, in progress and planned for BinX." };

export default function RoadmapPage() {
  return (
    <MarkdownPage
      file="docs/roadmap.md"
      eyebrow="Project"
      hero={
        <PageHero
          eyebrow="Roadmap"
          title="The road ahead."
          lede="What's done, what's being built, and what comes after. BinX launches in January 2027; the road goes on from there."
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
      }
      after={
        <Banner
          title="Something missing?"
          text="If what you need isn't on the road yet, tell us. Ideas that come up often find their way onto it."
          href="/ideas"
          action="Share an idea"
        />
      }
    />
  );
}
