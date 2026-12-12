import { makeCameraPath, type CameraKeyframe, type SceneBudget, type SceneView, type Vec3 } from "@/lib/pillar-stage";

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
  idea: Readonly<{ kicker: string; title: string; body: readonly string[]; nodes: readonly Readonly<{ id: AimNodeId; label: string; line: string }>[] }>;
  scope: Readonly<{ kicker: string; title: string; items: readonly Readonly<{ id: string; name: string; copy: string }>[] }>;
  process: readonly Readonly<{ id: string; kicker: string; name: string; line: string }>[];
  cases: readonly CaseBlock[];
  closingLine: string; conceptNote: string;
}>;

export const digitalAdvertisingContent: DigitalAdvertisingContent = {
  rootId: "digital-advertising", headingText: "Digital Advertising", kicker: "DIGITAL ADVERTISING / MUSCAT",
  heroHeadline: ["REACH,", "AIMED."],
  lead: "Paid and organic advertising, aimed at the people who matter.",
  idea: {
    kicker: "THE IDEA",
    title: "Say it to the people who matter.",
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
    kicker: "WHAT WE DO",
    title: "Creative and campaign management, together.",
    items: [
      { id: "creative", name: "Paid and organic creative", copy: "Paid and organic advertising creative and management, shaped for the formats each channel needs." },
      { id: "management", name: "Campaign management", copy: "Advertising campaign management from set-up through adjustment, with scope agreed for each campaign." },
      { id: "messaging", name: "Cross-channel messaging", copy: "One message carried consistently across the places an audience meets it." },
    ],
  },
  process: [
    { id: "aim", kicker: "01 / 03", name: "Aim.", line: "Decide who the message is for and what it should ask of them before any creative is made." },
    { id: "place", kicker: "02 / 03", name: "Place.", line: "Shape the creative for each placement and run the campaign where that audience pays attention." },
    { id: "learn", kicker: "03 / 03", name: "Learn.", line: "Read the response, adjust the creative and placement, and carry what worked into the next round." },
  ],
  cases: [
    {
      id: "mymo", kicker: "MYMO", title: "Advertising inside a wider mix.",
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
      id: "casabella", kicker: "CASABELLA", title: "Campaigns with a brand behind them.",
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
  driftHz: 0.15,   // slow wander of the audience points
  flowHz: 0.25,    // light travelling along the beam
  shimmerHz: 0.5,  // soft twinkle of individual points
  loopHz: 0.2,     // the CSS motion-graphic loops (five-second period)
} as const;
export const flashRatesHz: readonly number[] = Object.values(digitalAdvertisingRates);

export const digitalAdvertisingBudget: SceneBudget = { instancesPerCluster: 1600, totalInstances: 1600, drawCalls: 8, maxDpr: 1.5 };
export const digitalAdvertisingView: SceneView = { fovDeg: 40, shiftX: -0.38, near: 0.1, far: 120 };

/** Extremes of everything the hero draws (reticle, beam and frame column); the framing check projects these. */
export const digitalAdvertisingExtent: readonly Vec3[] = [[-3.2, -3.2, 0], [3.2, -3.2, 0], [3.2, 3.2, 0], [-3.2, 3.2, 0]];

const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 17], target: [0, 0, 0] },
  { at: 1, position: [1.2, 0.8, 15.5], target: [0, 0, 0] },
];
export const digitalAdvertisingCameraAt = makeCameraPath(keyframes);
