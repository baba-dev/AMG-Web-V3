import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, makeMorphPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Film & Motion hero, "Reel". Copy is drawn only from the approved Film & Motion specialism (approach and capabilities in
 * `specialisms.ts`). Never to appear here: client names, awards, view or reach figures, equipment or crew claims, guarantees.
 */
export const filmStages = [
  { id: "storyboard", label: "STORYBOARD", kicker: "01 / 04", hook: "Plan every shot.", line: "Map the opening shot, the turning point and the last frame, so the crew and your team share one plan." },
  { id: "shoot", label: "PRODUCTION", kicker: "02 / 04", hook: "Light the scene.", line: "Direct the action, light the scene and record sound around the approved shot list." },
  { id: "motion", label: "MOTION GRAPHICS", kicker: "03 / 04", hook: "Time every movement.", line: "Animated type, diagrams and product details, timed to the voiceover or the beat." },
  { id: "cut", label: "FINAL CUT", kicker: "04 / 04", hook: "Cut for every screen.", line: "Edit for pace, balance colour and sound, then adapt titles, captions and crops for each screen." },
] as const;

export const filmHeadline = ["FROM SCRIPT", "TO SCREEN."] as const;
export const filmClosingLine = "Scope agreed for each project.";

/** Hero, four stages (layer index = stage) and the pull-back. */
export const filmWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const filmContent: StageContent = {
  rootId: "film-hero", headingText: "Film & Motion", kicker: "FILM & MOTION / MUSCAT", heroHeadline: filmHeadline,
  closingLine: filmClosingLine,
  pillars: filmStages, window: filmWindow, scrollLength: "700%",
};

export function filmStageAt(p: number): number {
  return pillarIndexAt(p, filmStages.length, filmWindow);
}

export const filmView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 } as const;
export const filmBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, filmStages.length, filmWindow.dissectEnd, filmWindow.expandEnd);
const poses: readonly [Vec3, Vec3][] = [
  [[-2, 2, 31], [0, 0, 0]],
  [[3, 1, 30], [0, 0, 0]],
  [[0, 2.5, 33], [0, 0, 0]],
  [[2, 1.5, 28], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const filmCameraAt = makeCameraPath(keyframes);

/** Scroll progress -> shape index, 0..5 (0 reel, 1 storyboard, 2 light cone, 3 keyframe curves, 4 timeline, 5 reel again). */
export const filmMorphAt = makeMorphPath(filmWindow, filmStages.length);
