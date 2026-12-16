"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { appContent } from "@/lib/app-hero";
import { AppArt, AppPoster } from "./static-art";

const HandsetScene = createSceneLoader(() => import("./handset-scene"));

/** App Development's opening: a pinned WebGL "Handset" in fly mode, a calm static layout everywhere else. */
export function AppHero() {
  return <PillarExperience content={appContent} Poster={AppPoster} Art={AppArt} Scene={HandsetScene} finale={false} variant="slate" />;
}
