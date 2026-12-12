"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { filmContent } from "@/lib/film-hero";
import { FilmArt, FilmPoster } from "./static-art";

const ReelScene = createSceneLoader(() => import("./reel-scene"));

/** Film & Motion's opening: a pinned WebGL "Reel" in fly mode, a calm static layout everywhere else. */
export function FilmHero() {
  return <PillarExperience content={filmContent} Poster={FilmPoster} Art={FilmArt} Scene={ReelScene} finale={false} variant="slate" />;
}
