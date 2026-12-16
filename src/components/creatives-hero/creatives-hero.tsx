"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { creativesContent } from "@/lib/creatives-hero";
import { CreativesArt, CreativesPoster } from "./static-art";

const IrisScene = createSceneLoader(() => import("./iris-scene"));

/** Creative Production's opening: a pinned WebGL "Iris" in fly mode, a calm static layout everywhere else. */
export function CreativesHero() {
  return <PillarExperience content={creativesContent} Poster={CreativesPoster} Art={CreativesArt} Scene={IrisScene} finale={false} variant="slate" />;
}
