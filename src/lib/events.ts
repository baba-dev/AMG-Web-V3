import { progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { makeCameraPath, pillarIndexAt, type CameraKeyframe, type PillarCopy, type SceneBudget, type SceneView, type StageContent, type Vec3 } from "@/lib/pillar-stage";

/**
 * Events: owner-confirmed pillars only (3 Dec 2026), from Aiwa's published event offering and its documented event coverage.
 * Not offered, and never to appear here: ticketing, venue booking, catering, audio-visual hire, staffing, sponsorship sales,
 * attendance or event-count claims. No numbers, scores, logos, game IP, named clients or events, or real-event media.
 */
export type EventPillarId = "plan" | "brand" | "esports" | "production" | "coverage";
export type EventPillar = PillarCopy & Readonly<{ id: EventPillarId }>;

export const eventPillars: readonly EventPillar[] = [
  { id: "plan", label: "EVENT PLANNING", kicker: "01 / 05", hook: "Start with the idea.", line: "A creative idea, visual system and format shaped for the occasion." },
  { id: "brand", label: "BRANDED EXPERIENCES", kicker: "02 / 05", hook: "Step inside the brand.", line: "Branded experiences designed around your identity." },
  { id: "esports", label: "ESPORTS EVENTS", kicker: "03 / 05", hook: "Game on, in the room.", line: "Esports event orchestration, from format to finale." },
  { id: "production", label: "EVENT-DAY PRODUCTION", kicker: "04 / 05", hook: "Every cue in place.", line: "Planning, coordination and event-day support." },
  { id: "coverage", label: "COVERAGE & CONTENT", kicker: "05 / 05", hook: "Capture the moment.", line: "Photo and video coverage, plus the creative assets around the event." },
];

const heroHeadline = ["BRING PEOPLE", "TOGETHER."] as const;
const closingLine = "Scope agreed for each event.";
const conceptNote = "Conceptual illustration, not client event media.";

/** Hero, five pillars and the pull-back, in the widget kit's stage window (same as IT Support). */
const eventsWindow: StageWindow = { wholeEnd: 0.08, dissectEnd: 0.10, expandEnd: 0.90 };

/** Everything the shared pillar-stage page renders for Events. */
export const eventsContent: StageContent = {
  rootId: "events", headingText: "Events", kicker: "EVENTS / MUSCAT", heroHeadline, closingLine, conceptNote,
  pillars: eventPillars, window: eventsWindow, scrollLength: "800%",
};

/** Index of the current pillar (0..4), or -1 during the hero and the pull-back. */
export function eventsPillarAt(p: number): number { return pillarIndexAt(p, eventPillars.length, eventsWindow); }

/**
 * Photosensitivity: the scene's shared beat is time-based (there is no sound) and every blink, pulse and sweep rate it uses is
 * listed here, each at most 3 Hz. The shaders receive these values as uniforms, so this list is the source of truth.
 */
export const eventRates = {
  beatHz: 2,        // crowd ripple
  sweepHz: 0.2,     // moving-light beam sweeps
  cueHz: 0.25,      // cue ticks chasing along the rig
  scanlineHz: 1,    // screen scanlines: one line period per cycle, so this is also the flicker rate at any pixel
  blinkHz: 1,       // the record dot
  apertureHz: 0.3,  // aperture rings opening and closing
  waveHz: 0.2,      // corridor pulse and banner sway
  tileHz: 0.5,      // corridor light tiles
} as const;
export const beatHz = eventRates.beatHz;
export const flashRatesHz: readonly number[] = Object.values(eventRates);

/** Quads per cluster motif (planning, corridor, arena, truss, viewfinders); the scene asserts its built geometry matches. */
export const eventClusterInstanceCounts: readonly number[] = [26, 73, 125, 32, 24];

/** Five zones along a curve receding into the screen, swinging left and right. */
export const eventClusterCenters: readonly Vec3[] = [[3, 0, 0], [-4, 1, -13], [2, -1.5, -27], [-5, 1, -40], [1, 0.5, -55]];

export const eventsView: SceneView = { fovDeg: 42, shiftX: -0.3, near: 0.1, far: 220 };
export const eventsBudget: SceneBudget = { instancesPerCluster: 500, totalInstances: 2400, drawCalls: 14, maxDpr: 1.5 };

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const centroid: Vec3 = [0, 1, 2].map(k => eventClusterCenters.reduce((sum, c) => sum + c[k], 0) / eventClusterCenters.length) as unknown as Vec3;
const DWELL: Vec3 = [0, 1.4, 10.5];

/** Keyframes: wide hero, one dwell per pillar at the centre of its slice, then a high pull-back framing every zone. */
const keyframes: readonly CameraKeyframe[] = [
  { at: 0, position: [0, 8, 30], target: [0, 0, -14] },
  ...eventClusterCenters.map((c, i) => ({
    at: progressForIndex(i, eventClusterCenters.length, eventsWindow.dissectEnd, eventsWindow.expandEnd),
    position: add(c, DWELL), target: c,
  })),
  { at: 1, position: [0, 20, 32], target: centroid },
];
export const eventsCameraAt = makeCameraPath(keyframes);
