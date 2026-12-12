import { rng } from "@/components/pillar-stage/scene-kit";

/** Deterministic point targets for the "Reach, aimed." morph. Every shape fits inside `digitalAdvertisingReach` of the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
export type Vec = [number, number, number];
type Gen = (i: number, r: () => number) => Vec;

/** The four advertising frames: centre x, y, z, width, height. A banner, a square and a tall format. */
export const FRAMES: readonly (readonly [number, number, number, number, number])[] = [
  [0, 6, 0, 11, 3], [-4.2, -0.8, 1.5, 6.4, 6.4], [4.6, -1.2, -1.5, 3.6, 8.6],
];
/** Where the beam starts wide and where it comes to a point. */
export const BEAM_FROM = -9.5, BEAM_TO = 8.4, BEAM_OPEN = 5.5, TARGET_RINGS = [3, 6, 9] as const;
/** Five columns that climb from left to right: centre x, height. */
const BASE_Y = -5;
export const COLUMNS: readonly (readonly [number, number])[] = [[-8, 2.5], [-4, 4.4], [0, 6.3], [4, 8.2], [8, 10]];

/** 0. The audience: a slowly turning galaxy of three arms. */
const field: Gen = (_, r) => {
  const arm = Math.floor(r() * 3), t = Math.pow(r(), 0.6), rad = 0.5 + t * 9.4;
  const a = arm * (TAU / 3) + t * 4.4 + (r() - 0.5) * 0.5 * (1 - t * 0.4);
  return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * (0.5 + (1 - t) * 1.6)];
};
/** 1. Aim: concentric target rings, a crosshair and a dense core. */
const aim: Gen = (_, r) => {
  const pick = r();
  if (pick < 0.45) { const k = Math.floor(r() * 3), a = r() * TAU, rad = TARGET_RINGS[k] + (r() - 0.5) * 0.12; return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 0.3]; }
  if (pick < 0.6) { const v = (r() * 2 - 1) * 9.6, s = Math.abs(v) < 1 ? Math.sign(v || 1) * (1 + r()) : v; return r() < 0.5 ? [s, (r() - 0.5) * 0.12, 0] : [(r() - 0.5) * 0.12, s, 0]; }
  if (pick < 0.85) { const a = r() * TAU, rad = 1.3 * Math.sqrt(r()); return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 0.6]; }
  const a = r() * TAU, rad = 9 * Math.sqrt(r()); return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 1.2];
};
/** 2. One message, many formats: three frames at different depths, each with its outline and content lines. */
const frames: Gen = (i, r) => {
  const [cx, cy, cz, w, h] = FRAMES[i % FRAMES.length];
  if (r() < 0.6) {
    const side = r() * 2 * (w + h);
    let px: number, py: number;
    if (side < w) { px = side - w / 2; py = -h / 2; } else if (side < w + h) { px = w / 2; py = side - w - h / 2; }
    else if (side < 2 * w + h) { px = w / 2 - (side - w - h); py = h / 2; } else { px = -w / 2; py = h / 2 - (side - 2 * w - h); }
    return [cx + px, cy + py, cz];
  }
  const row = Math.floor(r() * 6), len = (0.3 + ((row * 7) % 5) * 0.12) * w;
  return [cx - w / 2 + 0.12 * w + r() * len, cy + h / 2 - 0.2 * h - row * 0.11 * h, cz + 0.01];
};
/** 3. Place: the audience funnels down a beam into one point, ringed. */
const beam: Gen = (_, r) => {
  if (r() < 0.14) { const a = r() * TAU, rad = r() < 0.5 ? 1.6 : 2.4; return [BEAM_TO + Math.cos(a) * rad * 0.3, Math.sin(a) * rad, Math.cos(a) * rad * 0.5]; }
  const t = Math.pow(r(), 0.85), x = BEAM_FROM + (BEAM_TO - BEAM_FROM) * t, spread = BEAM_OPEN * Math.pow(1 - t, 1.3) + 0.12;
  const a = r() * TAU, rad = spread * Math.sqrt(r());
  return [x, Math.cos(a) * rad, Math.sin(a) * rad * 0.6];
};
/** 4. Learn: five columns that climb, each built from stacked rows. */
const columns: Gen = (i, r) => {
  if (r() < 0.07) return [(r() * 2 - 1) * 9.6, BASE_Y - 0.1, 0];
  const [cx, h] = COLUMNS[i % COLUMNS.length], row = Math.floor(r() * (h / 0.45));
  return [cx + (r() - 0.5) * 1.7, BASE_Y + row * 0.45 + (r() - 0.5) * 0.08, (r() - 0.5) * 0.5];
};

const gens: readonly Gen[] = [field, aim, frames, beam, columns];

export type ShapeData = { shapes: Float32Array[]; scatter: Float32Array; seed: Float32Array };
export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(17 + g * 103);
    const out = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) out.set(gen(i, r), i * 3);
    return out;
  });
  const r = rng(9);
  const scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    scatter.set([(r() - 0.5) * 70, (r() - 0.5) * 44, (r() - 0.5) * 60 - 10], i * 3);
    seed[i] = r();
  }
  return { shapes, scatter, seed };
}
