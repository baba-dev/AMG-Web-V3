"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { itSupportContent, type PillarId } from "@/lib/it-support";
import { PillarArt } from "./pillar-art";
import { ItSupportSections } from "./it-support-sections";
import { StaticPoster } from "./static-poster";

const ItSupportScene = createSceneLoader(() => import("./control-room"));
const Art = ({ id }: { id: string }) => <PillarArt id={id as PillarId} />;

/** IT Support: pinned WebGL Control Room in fly mode, a calm static layout everywhere else. */
export function ItSupportExperience() {
  return <PillarExperience content={itSupportContent} Poster={StaticPoster} Art={Art} Scene={ItSupportScene} After={ItSupportSections} />;
}
