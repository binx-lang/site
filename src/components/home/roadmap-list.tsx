"use client";

import { useState } from "react";

import type { RoadmapStage } from "@/lib/roadmap";
import { cn } from "@/lib/utils";

const ALL = "All";

/** What's being built, next and later, with a button for each subject. */
export function RoadmapList({ stages }: { stages: RoadmapStage[] }) {
  const [area, setArea] = useState(ALL);
  const items = stages.flatMap((s) => s.items);
  const areas = [...new Set(items.map((i) => i.area))].sort();

  const button = (name: string, count: number) => (
    <button key={name} type="button" aria-pressed={area === name} onClick={() => setArea(name)} className={cn(area === name && "is-active")}>
      {name} <span className="home-pkg-count">{count}</span>
    </button>
  );

  return (
    <div className="home-road">
      <div role="group" aria-label="Show one subject" className="home-chips">
        {button(ALL, items.length)}
        {areas.map((a) => button(a, items.filter((i) => i.area === a).length))}
      </div>

      {stages.map((stage) => {
        const shown = stage.items.filter((i) => area === ALL || i.area === area);
        return (
          <section key={stage.id} id={stage.id} className="home-road-stage" aria-labelledby={`${stage.id}-title`} hidden={shown.length === 0}>
            <header>
              <h2 id={`${stage.id}-title`}>{stage.title}</h2>
              <p className="home-body">{stage.text}</p>
            </header>
            <ul>
              {shown.map((item) => (
                <li key={item.title}>
                  <h3>
                    {item.title} <span className="home-tag">{item.area}</span>
                  </h3>
                  <div className="home-road-text" dangerouslySetInnerHTML={{ __html: item.html }} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
