import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, makeMorphPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Creative Production hero, "Iris". Copy is drawn only from the approved Creatives specialism (approach and capabilities in
 * `specialisms.ts`). Never to appear here: client names, awards, view or reach figures, equipment or crew claims, guarantees.
 */
export const creativesStages = [
  { id: "idea", label: "FIND THE IDEA", kicker: "01 / 04", hook: "Start with the idea.", line: "Define the audience, creative direction and story before production begins." },
  { id: "frame", label: "MAKE IT REAL", kicker: "02 / 04", hook: "Composed, frame by frame.", line: "Design, shoot or animate the assets around the approved creative direction." },
  { id: "motion", label: "MAKE IT MOVE", kicker: "03 / 04", hook: "Give the story a rhythm.", line: "Film and video, animated graphics and vertical content for social-first channels." },
  { id: "finish", label: "FINISH WITH INTENT", kicker: "04 / 04", hook: "Ready for every format.", line: "Edit, retouch and prepare the work for the channels and formats it needs." },
] as const;

export const creativesHeadline = ["MAKE IT.", "UNMISSABLE."] as const;
export const creativesClosingLine = "Scope agreed for each project.";
export const creativesConceptNote = "Conceptual illustration, not client production media.";

/** Hero, four stages (layer index = stage) and the pull-back. */
export const creativesWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const creativesContent: StageContent = {
  rootId: "creatives-hero", headingText: "Creatives", kicker: "CREATIVE PRODUCTION / MUSCAT", heroHeadline: creativesHeadline,
  closingLine: creativesClosingLine, conceptNote: creativesConceptNote,
  pillars: creativesStages, window: creativesWindow, scrollLength: "700%",
};

export function creativesStageAt(p: number): number {
  return pillarIndexAt(p, creativesStages.length, creativesWindow);
}

export const creativesView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 } as const;
export const creativesBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, creativesStages.length, creativesWindow.dissectEnd, creativesWindow.expandEnd);
const poses: readonly [Vec3, Vec3][] = [
  [[2, 1.5, 29], [0, 0, 0]],
  [[4, 2.5, 31], [0, 0, 0]],
  [[-2, 2, 34], [0, 0, 0]],
  [[0, 2.5, 25], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const creativesCameraAt = makeCameraPath(keyframes);

/** Scroll progress -> shape index, 0..5 (0 iris, 1 sketch, 2 frames, 3 film strip, 4 lens, 5 iris again). */
export const creativesMorphAt = makeMorphPath(creativesWindow, creativesStages.length);
