import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, makeMorphPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Web Development hero, "Handset". Copy is drawn only from the approved App Development specialism (approach and capabilities in
 * `specialisms.ts`). Never to appear here: client names, awards, download or user figures, store rankings, guarantees.
 */
export const appStages = [
  { id: "task", label: "MAP THE TASK", kicker: "01 / 04", hook: "Start with the task.", line: "Learn who the app is for and which workflow it should simplify.", shopId: "AMG-SW-026" },
  { id: "prototype", label: "PROTOTYPE EARLY", kicker: "02 / 04", hook: "See it working early.", line: "Test a working first version with real users before the full build.", shopId: "AMG-SW-007" },
  { id: "connect", label: "BUILD AND CONNECT", kicker: "03 / 04", hook: "Joined to your business.", line: "Develop the app and join it to your data, payments and existing tools.", shopId: "AMG-SW-023" },
  { id: "device", label: "EVERY DEVICE", kicker: "04 / 04", hook: "On every device.", line: "Android, iOS and cross-platform apps, custom web applications and installable web apps.", shopId: "AMG-SW-003" },
] as const;

export const appHeadline = ["APPS BUILT", "AROUND YOU."] as const;
export const appClosingLine = "Scope agreed for each project.";

/** Hero, four stages (layer index = stage) and the pull-back. */
export const appWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const appContent: StageContent = {
  rootId: "app-hero", headingText: "App Development", kicker: "APP DEVELOPMENT / MUSCAT", heroHeadline: appHeadline,
  closingLine: appClosingLine,
  pillars: appStages, window: appWindow, scrollLength: "700%",
};

export function appStageAt(p: number): number {
  return pillarIndexAt(p, appStages.length, appWindow);
}

export const appView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 } as const;
export const appBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, appStages.length, appWindow.dissectEnd, appWindow.expandEnd);
const poses: readonly [Vec3, Vec3][] = [
  [[2, 1.5, 30], [0, 0, 0]],
  [[-2, 2, 32], [0, 0, 0]],
  [[2, 1, 30], [0, 0, 0]],
  [[0, 2.5, 29], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const appCameraAt = makeCameraPath(keyframes);

/** Scroll progress -> shape index, 0..5 (0 handset, 1 task flow, 2 prototype screens, 3 data link, 4 app grid, 5 handset again). */
export const appMorphAt = makeMorphPath(appWindow, appStages.length);
