import { activeIndexAt, clamp01, progressForIndex, type StageWindow } from "@/lib/widget-kit";

/**
 * IT Support: owner-confirmed pillars only (3 Dec 2026), drawn from the approved Development scope. Not offered, and
 * never to appear here: helpdesk or device support, office networks or cabling, response-time or uptime promises,
 * 24/7 cover, named certifications or partner tiers. No numbers, metrics or client deployments.
 */
export type PillarId = "cloud" | "email" | "apps" | "review" | "monitor";
export type Pillar = Readonly<{ id: PillarId; label: string; kicker: string; hook: string; line: string }>;

export const pillars: readonly Pillar[] = [
  { id: "cloud", label: "CLOUD & HOSTING", kicker: "01 / 05", hook: "Built on solid ground.", line: "Hosting, deployment and ongoing operations." },
  { id: "email", label: "BUSINESS EMAIL", kicker: "02 / 05", hook: "Your name. Your inbox.", line: "Business mailboxes and dedicated environments, set up and migrated." },
  { id: "apps", label: "APPLICATION CARE", kicker: "03 / 05", hook: "Always up to date.", line: "Updates, troubleshooting and improvements, scope agreed up front." },
  { id: "review", label: "SYSTEMS REVIEW", kicker: "04 / 05", hook: "Look before we leap.", line: "We assess what you have before recommending changes." },
  { id: "monitor", label: "CONNECTED MONITORING", kicker: "05 / 05", hook: "One screen. Every site.", line: "Central monitoring of sensors, power and video." },
];

export const heroHeadline = ["KEEP BUSINESS", "MOVING."] as const;
export const closingLine = "Terms agreed for each engagement.";
export const conceptNote = "Conceptual illustration, not client deployment media.";

/** Hero, five pillars (layer index = pillar) and the pull-back, expressed in the widget kit's stage window. */
export const itWindow: StageWindow = { wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90 };

/** Index of the current pillar (0..4), or -1 during the hero and the pull-back. */
export function pillarAt(p: number): number {
  return activeIndexAt(p, pillars.length, itWindow.dissectEnd, itWindow.expandEnd);
}

export type Vec3 = readonly [number, number, number];
export type CameraPose = Readonly<{ position: Vec3; target: Vec3 }>;

/** Five clusters strung along a gentle S-curve receding into the screen. */
export const clusterCenters: readonly Vec3[] = [[-5, 0, 0], [4, 1.5, -14], [-3, -1, -28], [5, 1, -42], [-2, 0, -56]];

/** Quads per cluster motif (cloud, email, apps, review, monitor); the scene asserts its built geometry matches. */
export const clusterInstanceCounts: readonly number[] = [108, 103, 120, 65, 43];

/** Shared by the engine's camera and by the framing check: field of view and the rightward shift of the frame. */
export const sceneView = { fovDeg: 42, shiftX: -0.3, near: 0.1, far: 220 } as const;

/** Where a world point lands on screen (NDC) for a pose and aspect; z is the depth in front of the camera (<= 0 means behind it). */
export function projectToNdc(point: Vec3, pose: CameraPose, aspect: number): Vec3 {
  const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v: Vec3): Vec3 => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const forward = unit(sub(pose.target, pose.position));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const rel = sub(point, pose.position);
  const depth = dot(rel, forward);
  const t = Math.tan((sceneView.fovDeg * Math.PI) / 360);
  return [dot(rel, right) / (depth * t * aspect) - sceneView.shiftX, dot(rel, up) / (depth * t), depth];
}

/** Frame budget for a mid-range laptop. */
export const sceneBudget = { instancesPerCluster: 400, totalInstances: 1800, drawCalls: 12, maxDpr: 1.5 } as const;

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const centroid: Vec3 = [0, 1, 2].map(k => clusterCenters.reduce((sum, c) => sum + c[k], 0) / clusterCenters.length) as unknown as Vec3;
const DWELL: Vec3 = [0, 1.4, 10.5]; // camera sits in front of and above the cluster it is dwelling on, far enough to frame all of it

/** Keyframes: wide hero, one dwell per pillar at the centre of its slice, then a high pull-back. */
const keyframes: readonly (Readonly<{ at: number } & CameraPose>)[] = [
  { at: 0, position: [0, 8, 30], target: [0, 0, -14] },
  ...clusterCenters.map((c, i) => ({
    at: progressForIndex(i, clusterCenters.length, itWindow.dissectEnd, itWindow.expandEnd),
    position: add(c, DWELL), target: c,
  })),
  { at: 1, position: [0, 20, 32], target: centroid },
];

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Pure camera path: smoothstep between keyframes, so the camera nearly rests at every pillar. */
export function cameraAt(p: number): CameraPose {
  const v = clamp01(p);
  let i = 0;
  while (i < keyframes.length - 2 && v > keyframes[i + 1].at) i++;
  const from = keyframes[i], to = keyframes[i + 1];
  const u = clamp01((v - from.at) / (to.at - from.at));
  const e = u * u * (3 - 2 * u);
  return { position: mix(from.position, to.position, e), target: mix(from.target, to.target, e) };
}
