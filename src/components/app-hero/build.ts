import { appBudget, appCameraAt, appMorphAt, appStageAt, appView } from "@/lib/app-hero";
import { makeMorphStageConfig } from "@/components/pillar-stage/morph-stage";
import { buildShapes } from "./shapes";

/** Handset: one point field that opens as a handset and morphs through the four stages of an app. */
export const appStageConfig = makeMorphStageConfig({
  cameraAt: appCameraAt, stageAt: appStageAt, morphAt: appMorphAt, view: appView, budget: appBudget, shapes: buildShapes,
});
