"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { webContent } from "@/lib/web-hero";
import { WebArt, WebPoster } from "./static-art";

const WireframeScene = createSceneLoader(() => import("./wireframe-scene"));

/** Web Development's opening: a pinned WebGL "Wireframe" in fly mode, a calm static layout everywhere else. */
export function WebHero() {
  return <PillarExperience content={webContent} Poster={WebPoster} Art={WebArt} Scene={WireframeScene} finale={false} variant="slate" />;
}
