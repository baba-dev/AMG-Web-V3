import { makeCameraPath, type CameraKeyframe, type SceneBudget, type SceneView, type Vec3 } from "@/lib/pillar-stage";

/**
 * Branding: only documented material. Capabilities and approach come from the Global specialism; Casabella and MYMO
 * deliverables from the published case studies (src/lib/work/case-studies.ts); images are the two archive pieces recovered
 * from Aiwa's former public website. No results, awards, extra clients, logos or invented figures, and no digits in copy.
 */
export type IdeaNodeId = "mark" | "grid" | "colour" | "type" | "applications";
export type CaseBlock = Readonly<{
  id: "casabella" | "mymo"; kicker: string; title: string; body: string;
  image: Readonly<{ src: string; width: number; height: number; alt: string; caption: string }>;
  deliverables: readonly Readonly<{ id: string; name: string; line: string }>[];
  href: `/work/${string}`;
}>;
export type BrandingContent = Readonly<{
  rootId: "branding"; headingText: "Branding"; kicker: "BRANDING / MUSCAT"; heroHeadline: readonly [string, string]; lead: string;
  idea: Readonly<{ kicker: string; title: string; body: readonly string[]; nodes: readonly Readonly<{ id: IdeaNodeId; label: string; line: string }>[] }>;
  cases: readonly CaseBlock[];
  process: readonly Readonly<{ id: string; kicker: string; name: string; line: string }>[];
  closingLine: string; conceptNote: string;
}>;

export const brandingContent: BrandingContent = {
  rootId: "branding", headingText: "Branding", kicker: "BRANDING / MUSCAT",
  heroHeadline: ["IDENTITY", "WITH INTENT."],
  lead: "Distinctive visual identities and consistent brand expression.",
  idea: {
    kicker: "01 / THE IDEA",
    title: "A brand is a promise kept everywhere.",
    body: [
      "Identity is more than a logo. It is the shared look, voice and system that keeps a business recognizable wherever people meet it.",
      "We build identities that hold together across formats, from the first mark to the last printed detail.",
    ],
    nodes: [
      { id: "mark", label: "Mark", line: "The recognizable core." },
      { id: "grid", label: "Grid", line: "The system that organizes it." },
      { id: "colour", label: "Colour", line: "A palette with a clear job." },
      { id: "type", label: "Type", line: "A voice that reads clearly." },
      { id: "applications", label: "Applications", line: "Everywhere the brand is seen." },
    ],
  },
  cases: [
    {
      id: "casabella", kicker: "02 / CASABELLA", title: "A recognizable retail world.",
      body: "Casabella is presented in Aiwa's portfolio as a wholesale and retail business. Aiwa's documented branding work gave it a cohesive identity: related brand materials under one visual language.",
      image: {
        src: "/media/archive/casabella-discount.webp", width: 1080, height: 1080,
        alt: "Archive artwork published for Casabella on Aiwa's former website",
        caption: "Archive artwork published on Aiwa's former website. Not a new deliverable.",
      },
      deliverables: [
        { id: "logo", name: "Logo design", line: "Listed in the published branding scope." },
        { id: "identity", name: "Brand identity", line: "A consistent look across the business." },
        { id: "theme", name: "Theme design", line: "A coordinated visual theme." },
        { id: "cards", name: "Business cards", line: "Printed identity applications." },
      ],
      href: "/work/casabella-oman",
    },
    {
      id: "mymo", kicker: "03 / MYMO", title: "One identity. Many touchpoints.",
      body: "Aiwa's documented involvement with MYMO covers brand guidelines and a wider communications mix, not just a standalone logo: identity guidance for consistent use across channels.",
      image: {
        src: "/media/archive/mymo-coffee.webp", width: 1080, height: 1080,
        alt: "Archive artwork published for MYMO on Aiwa's former website",
        caption: "Archive artwork published on Aiwa's former website. Not a new deliverable.",
      },
      deliverables: [
        { id: "guidelines", name: "Brand guidelines", line: "Identity guidance for every channel." },
        { id: "digital", name: "Digital marketing", line: "Digital promotion and online presence." },
        { id: "advertising", name: "Advertising management", line: "Advertising campaign management." },
        { id: "print", name: "Signage and print", line: "On-demand signage and print services." },
      ],
      href: "/work/mymo-express",
    },
  ],
  process: [
    { id: "understand", kicker: "01 / 03", name: "Understand.", line: "Learn the audience, the market and the meaning behind the message before creative execution." },
    { id: "connect", kicker: "02 / 03", name: "Connect.", line: "Develop a recognizable voice and visual language with room for different channels." },
    { id: "adapt", kicker: "03 / 03", name: "Adapt.", line: "Shape the format for the places a brand actually needs to be seen." },
  ],
  closingLine: "Scope agreed for each identity.",
  conceptNote: "Conceptual illustration and archive artwork, not new client deliverables.",
};

/**
 * Photosensitivity: every drift, morph and shimmer rate the hero uses is listed here, each at most 3 Hz.
 * The shaders receive these as uniforms, so this list is the source of truth.
 */
export const brandingRates = {
  driftHz: 0.15,   // slow wander of the point cloud
  morphHz: 0.2,    // mark-to-grid breathing
  shimmerHz: 0.5,  // soft twinkle of individual points
  loopHz: 0.2,     // the CSS motion-graphic loops (five-second period)
} as const;
export const flashRatesHz: readonly number[] = Object.values(brandingRates);

export const brandingBudget: SceneBudget = { instancesPerCluster: 1500, totalInstances: 1500, drawCalls: 8, maxDpr: 1.5 };
export const brandingView: SceneView = { fovDeg: 40, shiftX: -0.25, near: 0.1, far: 120 };

/** Extremes of everything the hero draws (the mark and the 3x3 grid around it); the framing check projects these. */
export const brandingMarkExtent: readonly Vec3[] = [[-3.2, -3.2, 0], [3.2, -3.2, 0], [3.2, 3.2, 0], [-3.2, 3.2, 0]];

const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 0, 15], target: [0, 0, 0] },
  { at: 1, position: [1.2, 0.8, 13.5], target: [0, 0, 0] },
];
export const brandingCameraAt = makeCameraPath(keyframes);
