import { officeBudget, officeCameraAt, officeMorphAt, officeStageAt, officeView } from "@/lib/office-hero";
import { makeMorphStageConfig } from "@/components/pillar-stage/morph-stage";
import { buildShapes } from "./shapes";

/** Arrival: one point field that goes from a map pin to the coast, the street grid, a time and a message. */
export const officeStageConfig = makeMorphStageConfig({
  cameraAt: officeCameraAt, stageAt: officeStageAt, morphAt: officeMorphAt, view: officeView, budget: officeBudget, shapes: buildShapes,
});
