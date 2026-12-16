"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { servicesContent } from "@/lib/services-hero";
import { ServicesArt, ServicesPoster } from "./static-art";

const NetworkScene = createSceneLoader(() => import("./network-scene"));

/** The services opening: a pinned WebGL constellation in fly mode, a calm static layout everywhere else. */
export function ServicesHero() {
  return <PillarExperience content={servicesContent} Poster={ServicesPoster} Art={ServicesArt} Scene={NetworkScene} finale={false} variant="slate" />;
}
