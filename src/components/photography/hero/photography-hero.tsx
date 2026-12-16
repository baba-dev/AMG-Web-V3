"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { photographyContent } from "@/lib/photography";
import { PhotographyArt, PhotographyPoster } from "./static-art";

const PhotographyScene = createSceneLoader(() => import("./photography-scene"));

/** Photography's opening: a pinned WebGL "Light Study" in fly mode, a calm static layout everywhere else. */
export function PhotographyHero() {
  return <PillarExperience content={photographyContent} Poster={PhotographyPoster} Art={PhotographyArt} Scene={PhotographyScene} finale={false} debugPrimary={false} scrollAnchor={false} />;
}
