import { webBudget, webCameraAt, webMorphAt, webStageAt, webView } from "@/lib/web-hero";
import { makeMorphStageConfig } from "@/components/pillar-stage/morph-stage";
import { buildShapes } from "./shapes";

/** Wireframe: one point field that opens as stacked browser windows and morphs through the four stages of a site. */
export const webStageConfig = makeMorphStageConfig({
  cameraAt: webCameraAt, stageAt: webStageAt, morphAt: webMorphAt, view: webView, budget: webBudget, shapes: buildShapes,
});
