import { marketingBudget, marketingCameraAt, marketingMorphAt, marketingStageAt, marketingView } from "@/lib/marketing-hero";
import { makeMorphStageConfig } from "@/components/pillar-stage/morph-stage";
import { buildShapes } from "./shapes";

/** Signal Echo: one point field that morphs through the campaign's four stages, inside a set of drifting broadcast rings. */
export const marketingStageConfig = makeMorphStageConfig({
  cameraAt: marketingCameraAt, stageAt: marketingStageAt, morphAt: marketingMorphAt, view: marketingView, budget: marketingBudget,
  shapes: buildShapes, rings: true,
});
