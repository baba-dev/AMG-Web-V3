import { filmBudget, filmCameraAt, filmMorphAt, filmStageAt, filmView } from "@/lib/film-hero";
import { makeMorphStageConfig } from "@/components/pillar-stage/morph-stage";
import { buildShapes } from "./shapes";

/** Reel: one point field that opens as a film reel and morphs through the four stages of a film. */
export const filmStageConfig = makeMorphStageConfig({
  cameraAt: filmCameraAt, stageAt: filmStageAt, morphAt: filmMorphAt, view: filmView, budget: filmBudget, shapes: buildShapes,
});
