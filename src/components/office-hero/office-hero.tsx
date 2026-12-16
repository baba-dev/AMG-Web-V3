"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { OfficeLocation } from "@/components/contact/office-location";
import { officeContent } from "@/lib/office-hero";
import { OfficeArt, OfficePoster } from "./static-art";

const ArrivalScene = createSceneLoader(() => import("./arrival-scene"));

/** The office opening: a pinned WebGL journey from the coast to the door in fly mode, a calm static layout everywhere else. */
const Details = () => <OfficeLocation standalone underHero />;

export function OfficeHero() {
  return <PillarExperience content={officeContent} Poster={OfficePoster} Art={OfficeArt} Scene={ArrivalScene} After={Details} finale={false} variant="slate" />;
}
