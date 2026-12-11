import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Marketing hero, "Signal Echo". Copy is drawn only from the approved Marketing specialism (approach and capabilities in
 * `specialisms.ts`). Never to appear here: results, reach or engagement figures, client names, platform logos, guarantees.
 */
export type MarketingStageId = "listen" | "create" | "channels" | "learn";

export const marketingStages = [
  { id: "listen", label: "LISTEN FIRST", kicker: "01 / 04", hook: "Start with the audience.", line: "Understand the brand voice and where the conversations already happen." },
  { id: "create", label: "MAKE IT MATTER", kicker: "02 / 04", hook: "Made for people, not templates.", line: "Design the message and the content around what the audience needs." },
  { id: "channels", label: "RIGHT CHANNELS", kicker: "03 / 04", hook: "The right format in the right place.", line: "Social media planning and digital campaigns, paid and organic." },
  { id: "learn", label: "KEEP LEARNING", kicker: "04 / 04", hook: "Every response shapes the next move.", line: "Use response and context to inform the next creative decision." },
] as const;

export const marketingHeadline = ["STORIES THAT", "TRAVEL."] as const;
export const marketingClosingLine = "Scope agreed for each campaign.";
export const marketingConceptNote = "Conceptual illustration, not client campaign media.";

/** Hero, four stages (layer index = stage) and the pull-back. */
export const marketingWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const marketingContent: StageContent = {
  rootId: "marketing-hero", headingText: "Marketing", kicker: "MARKETING / MUSCAT", heroHeadline: marketingHeadline,
  closingLine: marketingClosingLine, conceptNote: marketingConceptNote,
  pillars: marketingStages, window: marketingWindow, scrollLength: "700%",
};

export function marketingStageAt(p: number): number {
  return pillarIndexAt(p, marketingStages.length, marketingWindow);
}

export const marketingView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 } as const;
export const marketingBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, marketingStages.length, marketingWindow.dissectEnd, marketingWindow.expandEnd);
const HOLD = 0.045; // each stage rests for this much progress either side of its centre

const poses: readonly [Vec3, Vec3][] = [
  [[3, 1.5, 30], [0, 0, 0]],
  [[-3, 3, 29], [0, 0, 0]],
  [[2, -1, 27], [0, 0, 0]],
  [[0, 4, 31], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 9, 54], target: [0, 0, 0] },
];
export const marketingCameraAt = makeCameraPath(keyframes);

/**
 * Scroll progress -> shape index, 0..5 (0 rings, 1 audience, 2 form, 3 screens, 4 echo, 5 rings again).
 * Plateaus on each stage so the shape settles while its copy is read.
 */
export function marketingMorphAt(p: number): number {
  const stops: [number, number][] = [[0, 0], [marketingWindow.wholeEnd, 0]];
  marketingStages.forEach((_, i) => { stops.push([centre(i) - HOLD, i + 1], [centre(i) + HOLD, i + 1]); });
  stops.push([1, 5]);
  const v = Number.isNaN(p) ? 0 : Math.min(1, Math.max(0, p));
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [a, am] = stops[i - 1], [b, bm] = stops[i];
      return b > a ? am + ((v - a) / (b - a)) * (bm - am) : bm;
    }
  }
  return 5;
}
