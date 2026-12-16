import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, makeMorphPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Web Development hero, "Wireframe". Copy is drawn only from the approved Web Development specialism (approach and capabilities in
 * `specialisms.ts`). Never to appear here: client names, awards, traffic or speed figures, uptime or security guarantees.
 */
export const webStages = [
  { id: "shape", label: "SHAPE THE SITE", kicker: "01 / 04", hook: "Start with the visitor.", line: "Agree the audience, the pages and the one action each page should lead to.", shopId: "AMG-WB-003" },
  { id: "build", label: "DESIGN AND BUILD", kicker: "02 / 04", hook: "Fits every screen.", line: "Responsive layouts, accessible interfaces and content that reads well on every screen.", shopId: "AMG-WB-004" },
  { id: "sell", label: "STORES AND LANGUAGES", kicker: "03 / 04", hook: "Ready to sell, in any language.", line: "Storefront, payment and checkout workflows where needed, with right-to-left layouts and multilingual content.", shopId: "AMG-EC-001" },
  { id: "care", label: "LAUNCH AND CARE", kicker: "04 / 04", hook: "Launch, then look after it.", line: "Look after updates, speed and security, with scope agreed up front.", shopId: "AMG-WB-026" },
] as const;

export const webHeadline = ["WEBSITES THAT", "WORK HARD."] as const;
export const webClosingLine = "Scope agreed for each project.";

/** Hero, four stages (layer index = stage) and the pull-back. */
export const webWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const webContent: StageContent = {
  rootId: "web-hero", headingText: "Web Development", kicker: "WEB DEVELOPMENT / MUSCAT", heroHeadline: webHeadline,
  closingLine: webClosingLine,
  pillars: webStages, window: webWindow, scrollLength: "700%",
};

export function webStageAt(p: number): number {
  return pillarIndexAt(p, webStages.length, webWindow);
}

export const webView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 } as const;
export const webBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, webStages.length, webWindow.dissectEnd, webWindow.expandEnd);
const poses: readonly [Vec3, Vec3][] = [
  [[-2, 1.5, 31], [0, 0, 0]],
  [[2, 2, 31], [0, 0, 0]],
  [[0, 1, 30], [0, 0, 0]],
  [[2, 2.5, 29], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const webCameraAt = makeCameraPath(keyframes);

/** Scroll progress -> shape index, 0..5 (0 stacked windows, 1 sitemap, 2 breakpoints, 3 globe, 4 gauge, 5 stacked windows again). */
export const webMorphAt = makeMorphPath(webWindow, webStages.length);
