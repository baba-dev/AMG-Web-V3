import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, pillarIndexAt, type CameraKeyframe, type SceneBudget, type SceneView, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Digital Advertising: only documented material. Scope wording comes from the Marketing record in `specialisms.ts`
 * ("Paid and organic advertising creative and management") and from the published MYMO and Casabella case studies
 * (`work/case-studies.ts`, `work/case-study-showcase.ts`); images are the two archive pieces recovered from Aiwa's former
 * public website. No platform names, results, awards, extra clients, logos or figures, and no digits in copy.
 */
export const DIGITAL_ADVERTISING_ACCENT = "#8fd3ff";

export type AimNodeId = "message" | "audience" | "placement" | "learning";
export type DeliverableLine = Readonly<{ id: string; name: string; line: string }>;
export type CaseBlock = Readonly<{
  id: "mymo" | "casabella"; kicker: string; title: string; body: string;
  image: Readonly<{ src: string; width: number; height: number; alt: string; caption: string }>;
  deliverables: readonly DeliverableLine[];
  href: `/work/${string}`;
}>;
export type DigitalAdvertisingContent = Readonly<{
  rootId: "digital-advertising"; headingText: "Digital Advertising"; kicker: "DIGITAL ADVERTISING / MUSCAT";
  heroHeadline: readonly [string, string]; lead: string;
  idea: Readonly<{ kicker: string; title: readonly [string, string]; body: readonly string[]; nodes: readonly Readonly<{ id: AimNodeId; label: string; line: string }>[] }>;
  scope: Readonly<{ kicker: string; title: readonly [string, string]; items: readonly Readonly<{ id: string; name: string; copy: string }>[] }>;
  process: Readonly<{ kicker: string; title: readonly [string, string]; steps: readonly Readonly<{ id: string; kicker: string; name: string; line: string }>[] }>;
  cases: readonly CaseBlock[];
  closingLine: string; conceptNote: string;
}>;

export const digitalAdvertisingContent: DigitalAdvertisingContent = {
  rootId: "digital-advertising", headingText: "Digital Advertising", kicker: "DIGITAL ADVERTISING / MUSCAT",
  heroHeadline: ["REACH,", "AIMED."],
  lead: "Paid and organic advertising, aimed at the people who matter.",
  idea: {
    kicker: "02 / THE IDEA",
    title: ["SAY IT TO", "THE PEOPLE WHO MATTER."],
    body: [
      "Good advertising starts with who a message is for. The right audience, a clear ask and the right place to meet them matter more than being everywhere.",
      "We make the creative, run the campaign and keep adjusting it, so each round learns from the last.",
    ],
    nodes: [
      { id: "message", label: "Message", line: "One clear thing to say." },
      { id: "audience", label: "Audience", line: "The people it is for." },
      { id: "placement", label: "Placement", line: "Where they pay attention." },
      { id: "learning", label: "Learning", line: "What the response teaches." },
    ],
  },
  scope: {
    kicker: "03 / WHAT WE DO",
    title: ["CREATIVE AND CAMPAIGN", "MANAGEMENT, TOGETHER."],
    items: [
      { id: "creative", name: "Paid and organic creative", copy: "Paid and organic advertising creative and management, shaped for the formats each channel needs." },
      { id: "management", name: "Campaign management", copy: "Advertising campaign management from set-up through adjustment, with scope agreed for each campaign." },
      { id: "messaging", name: "Cross-channel messaging", copy: "One message carried consistently across the places an audience meets it." },
    ],
  },
  process: {
    kicker: "04 / THE APPROACH",
    title: ["AIM. PLACE.", "LEARN."],
    steps: [
      { id: "aim", kicker: "01 / 03", name: "Aim.", line: "Decide who the message is for and what it should ask of them before any creative is made." },
      { id: "place", kicker: "02 / 03", name: "Place.", line: "Shape the creative for each placement and run the campaign where that audience pays attention." },
      { id: "learn", kicker: "03 / 03", name: "Learn.", line: "Read the response, adjust the creative and placement, and carry what worked into the next round." },
    ],
  },
  cases: [
    {
      id: "mymo", kicker: "05 / MYMO", title: "Advertising inside a wider mix.",
      body: "Aiwa's documented work for MYMO Express spans digital promotion, brand management and advertising campaign management, with physical promotional materials alongside.",
      image: {
        src: "/media/archive/mymo-coffee.webp", width: 1080, height: 1080,
        alt: "Archive artwork published for MYMO on Aiwa's former website",
        caption: "Archive artwork published on Aiwa's former website. Not a new deliverable.",
      },
      deliverables: [
        { id: "digital", name: "Digital marketing", line: "Digital promotion and online presence." },
        { id: "advertising", name: "Advertising management", line: "Advertising campaign management." },
        { id: "guidelines", name: "Brand guidelines", line: "Identity guidance for every channel." },
      ],
      href: "/work/mymo-express",
    },
    {
      id: "casabella", kicker: "06 / CASABELLA", title: "Campaigns with a brand behind them.",
      body: "Aiwa's published Casabella work combines digital marketing, advertising and client servicing with a wider brand identity programme.",
      image: {
        src: "/media/archive/casabella-discount.webp", width: 1080, height: 1080,
        alt: "Archive artwork published for Casabella on Aiwa's former website",
        caption: "Archive artwork published on Aiwa's former website. Not a new deliverable.",
      },
      deliverables: [
        { id: "digital", name: "Digital marketing", line: "Planning and publishing across digital channels." },
        { id: "advertising", name: "Advertising campaigns", line: "One message carried across paid and organic channels." },
        { id: "servicing", name: "Client servicing", line: "One point of contact for briefs and approvals." },
      ],
      href: "/work/casabella-oman",
    },
  ],
  closingLine: "Scope agreed for each campaign.",
  conceptNote: "Conceptual illustration and archive artwork, not new client deliverables.",
};

/**
 * Photosensitivity: every drift, flow and shimmer rate the hero uses is listed here, each at most 3 Hz.
 * The shaders receive these as uniforms, so this list is the source of truth.
 */
export const digitalAdvertisingRates = {
  driftHz: 0.1,    // slow wander of the audience points
  flowHz: 0.25,    // light travelling along the beam
  shimmerHz: 0.5,  // soft twinkle of individual points
  loopHz: 0.2,     // the CSS motion-graphic loops (five-second period)
} as const;
export const flashRatesHz: readonly number[] = Object.values(digitalAdvertisingRates);

/** The hero's four stages. Copy is service-capability wording from the Marketing record: no results, figures, platform names or client media. */
export type DigitalAdvertisingStageId = "aim" | "shape" | "place" | "learn";
export const digitalAdvertisingStages = [
  { id: "aim", label: "AIM FIRST", kicker: "01 / 04", hook: "Start with who it's for.", line: "Decide who the message is for and what it should ask of them before any creative is made." },
  { id: "shape", label: "MADE TO FIT", kicker: "02 / 04", hook: "One message, many formats.", line: "Paid and organic advertising creative, shaped for the formats each channel needs." },
  { id: "place", label: "RIGHT PLACE", kicker: "03 / 04", hook: "Where they pay attention.", line: "Run the campaign where that audience is, and manage it from set-up through adjustment." },
  { id: "learn", label: "KEEP LEARNING", kicker: "04 / 04", hook: "Every response sharpens the next.", line: "Read the response, adjust the creative and placement, and carry what worked forward." },
] as const;

/** Hero: four stages (layer index = stage) and the pull-back. Same timing as the other campaign hero. */
export const digitalAdvertisingWindow: StageWindow = { wholeEnd: 0.1, dissectEnd: 0.12, expandEnd: 0.9 };

export const digitalAdvertisingStageContent: StageContent = {
  rootId: "digital-advertising", headingText: "Digital Advertising", kicker: "DIGITAL ADVERTISING / MUSCAT",
  heroHeadline: digitalAdvertisingContent.heroHeadline, closingLine: digitalAdvertisingContent.closingLine, conceptNote: "Conceptual illustration, not client campaign media.",
  pillars: digitalAdvertisingStages, window: digitalAdvertisingWindow, scrollLength: "700%",
};

export function digitalAdvertisingStageAt(p: number): number {
  return pillarIndexAt(p, digitalAdvertisingStages.length, digitalAdvertisingWindow);
}

export const digitalAdvertisingView: SceneView = { fovDeg: 40, shiftX: -0.28, near: 0.1, far: 160 };
export const digitalAdvertisingBudget: SceneBudget = { instancesPerCluster: 0, totalInstances: 0, drawCalls: 4, maxDpr: 1.5 };
/** Largest distance from the origin of any shape the field morphs through; the framing check projects it. */
export const digitalAdvertisingReach = 11;

const centre = (i: number) => progressForIndex(i, digitalAdvertisingStages.length, digitalAdvertisingWindow.dissectEnd, digitalAdvertisingWindow.expandEnd);
const HOLD = 0.045; // each stage rests for this much progress either side of its centre

const poses: readonly [Vec3, Vec3][] = [
  [[2, 1.5, 31], [0, 0, 0]],
  [[-3, 2, 30], [0, 0, 0]],
  [[3, -1, 30], [0, 0, 0]],
  [[0, 3, 32], [0, 0, 0]],
];
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 46], target: [0, 0, 0] },
  ...poses.map(([position, target], i) => ({ at: centre(i), position, target })),
  { at: 1, position: [0, 8, 54], target: [0, 0, 0] },
];
export const digitalAdvertisingCameraAt = makeCameraPath(keyframes);

/**
 * Scroll progress -> shape index, 0..5 (0 audience field, 1 aim, 2 ad frames, 3 beam, 4 climbing columns, 5 field again).
 * Plateaus on each stage so the shape settles while its copy is read.
 */
export function digitalAdvertisingMorphAt(p: number): number {
  const stops: [number, number][] = [[0, 0], [digitalAdvertisingWindow.wholeEnd, 0]];
  digitalAdvertisingStages.forEach((_, i) => { stops.push([centre(i) - HOLD, i + 1], [centre(i) + HOLD, i + 1]); });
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
