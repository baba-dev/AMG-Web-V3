import { creativesBudget, creativesCameraAt, creativesMorphAt, creativesStageAt, creativesView } from "@/lib/creatives-hero";
import { makeMorphStageConfig } from "@/components/pillar-stage/morph-stage";
import { buildShapes } from "./shapes";

/** Iris: one point field that opens as a camera iris and morphs through the four stages of a production. */
export const creativesStageConfig = makeMorphStageConfig({
  cameraAt: creativesCameraAt, stageAt: creativesStageAt, morphAt: creativesMorphAt, view: creativesView, budget: creativesBudget, shapes: buildShapes,
});
