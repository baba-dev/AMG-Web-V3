"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { eventsContent, type EventPillarId } from "@/lib/events";
import { PillarArt } from "./pillar-art";
import { EventsSections } from "./events-sections";
import { StaticPoster } from "./static-poster";

const EventsScene = createSceneLoader(() => import("./events-scene"));
const Art = ({ id }: { id: string }) => <PillarArt id={id as EventPillarId} />;

/** Events: pinned WebGL "Venue of Light" in fly mode, a calm static layout everywhere else. */
export function EventsExperience() {
  return <PillarExperience content={eventsContent} Poster={StaticPoster} Art={Art} Scene={EventsScene} After={EventsSections} />;
}
