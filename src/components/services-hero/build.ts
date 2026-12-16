import { servicesBudget, servicesCameraAt, servicesMorphAt, servicesStageAt, servicesView } from "@/lib/services-hero";
import { makeMorphStageConfig } from "@/components/pillar-stage/morph-stage";
import { buildShapes } from "./shapes";

/** Constellation: one point field, twelve linked nodes that morph through the three divisions and back to one group. */
export const servicesStageConfig = makeMorphStageConfig({
  cameraAt: servicesCameraAt, stageAt: servicesStageAt, morphAt: servicesMorphAt, view: servicesView, budget: servicesBudget, shapes: buildShapes,
});
