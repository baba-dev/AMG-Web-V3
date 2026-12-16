import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, makeMorphPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Office hero, "Arrival": from the Muscat coast to the door. Copy restates only facts already published on the site
 * (the address, the phone and email lines, the booking flow). Never to appear here: opening hours, parking, landmarks,
 * staff, visitor numbers, photographs, or any promise that someone will be on site.
 */
export const officeStages = [
  { id: "coast", label: "THE COAST", kicker: "01 / 04", hook: "Start at the sea.", line: "Aiwa works from Muscat, on the Gulf of Oman, in the Sultanate of Oman." },
  { id: "streets", label: "THE STREET", kicker: "02 / 04", hook: "Follow the grid.", line: "Our office is at 3711 Way, plus code HGRW+VMV. Open it in your maps app for turn-by-turn directions." },
  { id: "time", label: "A TIME", kicker: "03 / 04", hook: "Pick a time.", line: "Request a meeting with an agent first. They confirm the day and time with you." },
  { id: "hello", label: "SAY HELLO", kicker: "04 / 04", hook: "Or reach us first.", line: "Call, email or message us on WhatsApp. The details are just below." },
] as const;

export const officeHeadline = ["VISIT", "AIWA."] as const;
export const officeClosingLine = "One office. Muscat, Oman.";

/** Hero, four stages (layer index = stage) and the pull-back. */
export const officeWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const officeContent: StageContent = {
  rootId: "office-hero", headingText: "Visit our office", kicker: "AIWA / MUSCAT, OMAN", heroHeadline: officeHeadline,
  closingLine: officeClosingLine,
  pillars: officeStages, window: officeWindow, scrollLength: "600%",
};

export function officeStageAt(p: number): number {
  return pillarIndexAt(p, officeStages.length, officeWindow);
}

export const officeView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 } as const;
export const officeBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, officeStages.length, officeWindow.dissectEnd, officeWindow.expandEnd);
const poses: readonly [Vec3, Vec3][] = [
  [[-2, 2, 30], [0, 0, 0]],
  [[3, 3, 31], [0, 0, 0]],
  [[-2, 1, 30], [0, 0, 0]],
  [[0, 2, 29], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const officeCameraAt = makeCameraPath(keyframes);

/** Scroll progress -> shape index, 0..5 (0 opening pin field, 1 coast, 2 street grid, 3 time ruler, 4 ripples, 5 opening again). */
export const officeMorphAt = makeMorphPath(officeWindow, officeStages.length);
