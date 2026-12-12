import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, pillarIndexAt, type CameraKeyframe, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Photography hero, "Light Study", and the page's copy. Everything stated here is drawn from Aiwa's own service
 * catalogue (`src/lib/shop/catalogue.generated.ts`) or the approved Creatives specialism. Never to appear: results,
 * client names beyond the documented AquaPetro record, awards, equipment claims, guaranteed turnaround or reach figures.
 */
export type PhotographyStageId = "plan" | "light" | "capture" | "finish";

export const photographyStages = [
  { id: "plan", label: "PLAN THE FRAME", kicker: "01 / 04", hook: "Know the job of the picture.", line: "Audience, channels and formats are settled before anyone lifts a camera." },
  { id: "light", label: "SHAPE THE LIGHT", kicker: "02 / 04", hook: "Light decides the mood.", line: "Studio, location or workplace: the set, the angle and the light are planned around the subject." },
  { id: "capture", label: "CAPTURE", kicker: "03 / 04", hook: "Directed, not just taken.", line: "Products, people, places and events, shot with the final crop already in mind." },
  { id: "finish", label: "FINISH", kicker: "04 / 04", hook: "Edited. Retouched. Ready.", line: "Selected, polished and exported for web, print and social, so it can go straight to work." },
] as const;

export const photographyHeadline = ["WORTH A", "SECOND LOOK."] as const;
export const photographyClosingLine = "Scope and quote agreed for each shoot.";

/** Four stages (layer index = stage) between the opening and the pull-back. */
export const photographyWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const photographyContent: StageContent = {
  rootId: "photography-hero", headingText: "Photography", kicker: "PHOTOGRAPHY / MUSCAT", heroHeadline: photographyHeadline,
  closingLine: photographyClosingLine, pillars: photographyStages, window: photographyWindow, scrollLength: "700%",
};

export function photographyStageAt(p: number): number {
  return pillarIndexAt(p, photographyStages.length, photographyWindow);
}

export const photographyView = { fovDeg: 40, shiftX: -0.26, near: 0.1, far: 160 } as const;
export const photographyBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 } as const;

const centre = (i: number) => progressForIndex(i, photographyStages.length, photographyWindow.dissectEnd, photographyWindow.expandEnd);
const HOLD = 0.045; // each stage rests for this much progress either side of its centre

const poses: readonly [Vec3, Vec3][] = [
  [[0, 0.6, 31], [0, 0, 0]],
  [[2.5, 1, 28], [0, 0, 0]],
  [[-2, -0.6, 27], [0, 0, 0]],
  [[0, 2, 33], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 9, 54], target: [0, 0, 0] },
];
export const photographyCameraAt = makeCameraPath(keyframes);

/**
 * Scroll progress -> shape index, 0..5 (0 focus rings, 1 viewfinder, 2 light burst, 3 aperture, 4 contact sheet, 5 rings again).
 * Plateaus on each stage so the shape settles while its copy is read.
 */
export function photographyMorphAt(p: number): number {
  const stops: [number, number][] = [[0, 0], [photographyWindow.wholeEnd, 0]];
  photographyStages.forEach((_, i) => { stops.push([centre(i) - HOLD, i + 1], [centre(i) + HOLD, i + 1]); });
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

/** Output formats shown in the crop explorer. Ratios are width / height. Names describe common uses, not platform promises. */
export const cropFormats = [
  { id: "feed", ratio: 1, label: "1:1", use: "Square", note: "Social posts, marketplace listings and product grids." },
  { id: "portrait", ratio: 4 / 5, label: "4:5", use: "Portrait", note: "Tall feed posts and print-ready portraits." },
  { id: "story", ratio: 9 / 16, label: "9:16", use: "Vertical", note: "Stories, reels covers and phone-first screens." },
  { id: "print", ratio: 3 / 2, label: "3:2", use: "Print", note: "Brochures, editorial spreads and framed prints." },
  { id: "wide", ratio: 16 / 9, label: "16:9", use: "Widescreen", note: "Website heroes, displays and presentation decks." },
] as const;

/** Groups of catalogue services, by item id. Titles and summaries are read from the catalogue so they never drift. */
export const photographyGroups = [
  { id: "product", name: "Product & food", blurb: "Clean, consistent and made to sell.", ids: ["AMG-PH-001", "AMG-PH-002", "AMG-PH-016", "AMG-PH-003", "AMG-PH-019", "AMG-PH-020"] },
  { id: "people", name: "People & brand", blurb: "Faces and teams your audience can trust.", ids: ["AMG-PH-005", "AMG-PH-004", "AMG-PH-006", "AMG-PH-007"] },
  { id: "places", name: "Places & spaces", blurb: "Rooms, buildings and sites, shot true.", ids: ["AMG-PH-009", "AMG-PH-011", "AMG-PH-010", "AMG-PH-012", "AMG-PH-017", "AMG-PH-015", "AMG-PH-008"] },
  { id: "campaigns", name: "Events & campaigns", blurb: "Moments and big ideas, captured and kept.", ids: ["AMG-PH-013", "AMG-PH-014", "AMG-PH-018", "AMG-PH-021"] },
] as const;

export const photographyProcess = [
  { name: "Brief and plan", copy: "We start with what the image is for: the audience, the channel and the formats it needs to fill. Shot lists, locations and timings are agreed before the shoot." },
  { name: "Set and light", copy: "Studio, backdrop, workplace or location. We prepare the space, style the subject and light it deliberately, rather than hoping for a good moment." },
  { name: "Shoot", copy: "Directed on the day and framed with every final crop in mind, so one shoot delivers images that work across web, print and social." },
  { name: "Select and finish", copy: "The strongest frames are selected, edited and retouched, then exported in the formats agreed. Edited sets are planned for 3–10 business days after the shoot, once inputs are accepted." },
] as const;
