"use client";
import { useEffect, type ComponentType } from "react";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import type { SceneProps } from "@/components/pillar-stage/scene-loader";
import { eventsContent, type EventPillarId } from "@/lib/events";
import { PillarArt } from "./pillar-art";
import { StaticPoster } from "./static-poster";

const Art = ({ id }: { id: string }) => <PillarArt id={id as EventPillarId} />;
/** Temporary (Task 3 of the plan): the scene arrives in Task 4. Until then fly mode would show an empty stage, so hand over to the static layout. */
const EventsScene: ComponentType<SceneProps> = ({ onFail }) => { useEffect(() => { onFail(); }, [onFail]); return null; };

/** Events: pinned WebGL "Venue of Light" in fly mode, a calm static layout everywhere else. */
export function EventsExperience() {
  return <PillarExperience content={eventsContent} Poster={StaticPoster} Art={Art} Scene={EventsScene} />;
}
