import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, makeMorphPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Services hero, "Constellation": twelve specialisms in three divisions. Copy only restates the approved specialism summaries
 * (`specialisms-directory.ts`). Never to appear here: client names, awards, figures, guarantees.
 */
export const servicesStages = [
  { id: "creatives", label: "CREATIVES", kicker: "01 / 04", hook: "Make it worth watching.", line: "Creative production, film and motion, and audio: ideas made visible and finished for every format." },
  { id: "campaigns", label: "CAMPAIGNS", kicker: "02 / 04", hook: "Put it in front of people.", line: "Marketing, digital advertising, branding and events, planned as one conversation with your audience." },
  { id: "development", label: "DEVELOPMENT", kicker: "03 / 04", hook: "Build what it runs on.", line: "Websites, apps, management systems, cloud and practical IT support for connected business operations." },
  { id: "group", label: "ONE GROUP", kicker: "04 / 04", hook: "One team. One idea.", line: "Start with the problem you want solved. We bring the right disciplines to it." },
] as const;

export const servicesHeadline = ["EVERYTHING", "CONNECTS."] as const;
export const servicesClosingLine = "Twelve specialisms. One brief.";

/** Hero, four stages (layer index = stage) and the pull-back. */
export const servicesWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const servicesContent: StageContent = {
  rootId: "services-hero", headingText: "Services", kicker: "AIWA / WHAT WE DO", heroHeadline: servicesHeadline,
  closingLine: servicesClosingLine,
  pillars: servicesStages, window: servicesWindow, scrollLength: "700%",
};

export function servicesStageAt(p: number): number {
  return pillarIndexAt(p, servicesStages.length, servicesWindow);
}

export const servicesView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 } as const;
export const servicesBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, servicesStages.length, servicesWindow.dissectEnd, servicesWindow.expandEnd);
const poses: readonly [Vec3, Vec3][] = [
  [[2, 1.5, 30], [0, 0, 0]],
  [[-3, 2, 32], [0, 0, 0]],
  [[3, 1, 31], [0, 0, 0]],
  [[0, 2.5, 29], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const servicesCameraAt = makeCameraPath(keyframes);

/** Scroll progress -> shape index, 0..5 (0 constellation, 1 orbits, 2 spiral, 3 lattice, 4 hub, 5 constellation again). */
export const servicesMorphAt = makeMorphPath(servicesWindow, servicesStages.length);
