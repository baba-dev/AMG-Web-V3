import { rng } from "@/components/pillar-stage/scene-kit";

/** Deterministic point targets for the Light Study morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type Gen = (i: number, r: () => number) => [number, number, number];

/** Opening and closing: concentric focus rings, gently dished like the elements of a lens. */
const RINGS = 11;
const focusRings: Gen = (_, r) => {
  const k = Math.floor(r() * RINGS), a = r() * TAU, rad = 1.1 + k * 0.86 + (r() - 0.5) * 0.06;
  return [Math.cos(a) * rad, Math.sin(a) * rad, -rad * rad * 0.02 + Math.sin(a * 2 + k) * 0.2];
};

/** Plan the frame: a 3:2 viewfinder with corner brackets, rule-of-thirds lines and a focus square. */
const viewfinder: Gen = (_, r) => {
  const W = 8.6, H = 5.8, t = r();
  if (t < 0.28) { // outer frame
    const s = r() * 2 * (2 * W + 2 * H);
    if (s < 2 * W) return [s - W, -H, 0];
    if (s < 2 * W + 2 * H) return [W, s - 2 * W - H, 0];
    if (s < 4 * W + 2 * H) return [W - (s - 2 * W - 2 * H), H, 0];
    return [-W, H - (s - 4 * W - 2 * H), 0];
  }
  if (t < 0.5) { // corner brackets, thick and slightly proud
    const sx = r() < 0.5 ? -1 : 1, sy = r() < 0.5 ? -1 : 1, along = r() * 2.4, off = (r() - 0.5) * 0.5;
    return r() < 0.5 ? [sx * (W + 0.9 - along), sy * (H + 0.9 + off), 0.6] : [sx * (W + 0.9 + off), sy * (H + 0.9 - along), 0.6];
  }
  if (t < 0.74) { // thirds
    const k = Math.floor(r() * 4), s = (r() - 0.5) * 2;
    return k < 2 ? [(k === 0 ? -W : W) / 3 + (r() - 0.5) * 0.08, s * H, -0.2] : [s * W, ((k === 2 ? -H : H) / 3) + (r() - 0.5) * 0.08, -0.2];
  }
  // focus square and crosshair
  const q = 1.15;
  if (r() < 0.6) { const s = r() * 8 * q; const e = Math.floor(s / (2 * q)), u = (s % (2 * q)) - q; return [[u, -q, 0.3], [q, u, 0.3], [-u, q, 0.3], [-q, -u, 0.3]][e % 4] as [number, number, number]; }
  const u = (r() - 0.5) * 0.9; return r() < 0.5 ? [u, (r() - 0.5) * 0.7, 0.3] : [(r() - 0.5) * 0.7, u, 0.3];
};

/** Shape the light: a disc and rays fanning out, thinning toward the edge. */
const lightBurst: Gen = (_, r) => {
  if (r() < 0.26) { const a = r() * TAU, rad = 2.05 * Math.sqrt(r()); return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 0.4]; }
  const ray = Math.floor(r() * 28), a = (ray / 28) * TAU + (ray % 2 ? 0.02 : 0), len = ray % 3 === 0 ? 9.8 : ray % 3 === 1 ? 7.4 : 5.4;
  const rad = 2.9 + Math.pow(r(), 0.8) * (len - 2.9);
  return [Math.cos(a) * rad + (r() - 0.5) * 0.12, Math.sin(a) * rad + (r() - 0.5) * 0.12, (r() - 0.5) * 0.5];
};

/** Capture: a six-blade aperture, the iris wide open with its blade edges sweeping out to the barrel. */
const aperture: Gen = (_, r) => {
  const t = r(), N = 6;
  if (t < 0.26) { const a = r() * TAU; return [Math.cos(a) * 9.3, Math.sin(a) * 9.3, 0]; }
  const k = Math.floor(r() * N), a0 = (k / N) * TAU + 0.18;
  if (t < 0.7) { // blade edges: from an inner vertex out to the barrel, tangent-ish
    const s = r(), ax = Math.cos(a0) * 3.3, ay = Math.sin(a0) * 3.3, bx = Math.cos(a0 + 1.12) * 9.1, by = Math.sin(a0 + 1.12) * 9.1;
    return [ax + (bx - ax) * s, ay + (by - ay) * s, s * 0.3];
  }
  const a1 = ((k + 1) / N) * TAU + 0.18, s = r(); // the hexagonal opening
  return [Math.cos(a0) * 3.3 + (Math.cos(a1) * 3.3 - Math.cos(a0) * 3.3) * s, Math.sin(a0) * 3.3 + (Math.sin(a1) * 3.3 - Math.sin(a0) * 3.3) * s, 0.6];
};

/** Finish: a contact sheet, three by three frames, a few marked as the selects. */
const contactSheet: Gen = (i, r) => {
  const cell = i % 9, cx = ((cell % 3) - 1) * 6.1, cy = (1 - Math.floor(cell / 3)) * 4.2, w = 2.55, h = 1.75;
  if (r() < 0.55) { // frame outline
    const s = r() * 2 * (2 * w + 2 * h);
    if (s < 2 * w) return [cx + s - w, cy - h, 0];
    if (s < 2 * w + 2 * h) return [cx + w, cy + s - 2 * w - h, 0];
    if (s < 4 * w + 2 * h) return [cx + w - (s - 2 * w - 2 * h), cy + h, 0];
    return [cx - w, cy + h - (s - 4 * w - 2 * h), 0];
  }
  if (cell === 1 || cell === 5 || cell === 6) { // selects: a filled interior
    return [cx + (r() - 0.5) * 2 * (w - 0.3), cy + (r() - 0.5) * 2 * (h - 0.3), 0.15];
  }
  const s = r(); return [cx - w + 0.4 + s * (2 * w - 0.8), cy - h + 0.5 + s * 1.2 * (r() < 0.5 ? 1 : 0.55), 0.1]; // a horizon stroke
};

const gens: readonly Gen[] = [focusRings, viewfinder, lightBurst, aperture, contactSheet];

export type ShapeData = { shapes: Float32Array[]; scatter: Float32Array; seed: Float32Array };
export function buildShapes(): ShapeData {
  const shapes = gens.map(gen => {
    const r = rng(23 + gens.indexOf(gen) * 97);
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
