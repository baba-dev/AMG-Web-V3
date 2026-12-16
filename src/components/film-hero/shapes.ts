import { rng } from "@/components/pillar-stage/scene-kit";
import type { ShapeData } from "@/components/pillar-stage/morph-stage";

/** Deterministic point targets for the Reel morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type Gen = (i: number, r: () => number) => [number, number, number];

/** Opening: a film reel, two flanges, six sprocket holes round a hub and spokes. */
const reel: Gen = (_, r) => {
  const q = r();
  if (q < 0.34) { const a = r() * TAU, z = r() < 0.5 ? -0.7 : 0.7; return [Math.cos(a) * 9, Math.sin(a) * 9, z]; }
  if (q < 0.5) { const a = r() * TAU; return [Math.cos(a) * 2, Math.sin(a) * 2, (r() - 0.5) * 1.4]; }
  if (q < 0.8) { const h = Math.floor(r() * 6), a = r() * TAU, c = (h * TAU) / 6; return [Math.cos(c) * 5.4 + Math.cos(a) * 1.7, Math.sin(c) * 5.4 + Math.sin(a) * 1.7, 0.7]; }
  const s = Math.floor(r() * 6), t = r(), c = (s * TAU) / 6 + TAU / 12, rad = 2 + t * 7;
  return [Math.cos(c) * rad, Math.sin(c) * rad, 0];
};
/** Storyboard: a flat 3 x 2 grid of 16:9 frames. */
const storyboard: Gen = (_, r) => {
  const col = Math.floor(r() * 3), row = Math.floor(r() * 2), w = 5.6, h = 3.15, per = r() * 2 * (w + h);
  let x: number, y: number;
  if (per < w) { x = per; y = 0; } else if (per < w + h) { x = w; y = per - w; } else if (per < 2 * w + h) { x = w - (per - w - h); y = h; } else { x = 0; y = h - (per - 2 * w - h); }
  return [x + (col - 1) * 6.3 - w / 2, y + (row - 0.5) * 3.9 - h / 2 + (row ? 0 : 0), (r() - 0.5) * 0.3];
};
/** Production: a light cone from a lamp on the left, rays and rings widening toward the scene. */
const AX: [number, number, number] = [0.9, -0.42, 0];
const cone: Gen = (_, r) => {
  const L = 12.5, apex = [-9, 4, 0];
  const n = Math.hypot(AX[0], AX[1]), d = [AX[0] / n, AX[1] / n], u = [-d[1], d[0]];
  let t: number, a: number;
  if (r() < 0.45) { t = [0.45, 0.7, 1][Math.floor(r() * 3)]; a = r() * TAU; } else { t = r(); a = (Math.floor(r() * 14) * TAU) / 14; }
  const rad = t * 5.2, s = Math.cos(a) * rad, z = Math.sin(a) * rad;
  return [apex[0] + d[0] * t * L + u[0] * s, apex[1] + d[1] * t * L + u[1] * s, z];
};
/** Motion graphics: three keyframe curves at different depths, diamonds marking the keys. */
const curves: Gen = (_, r) => {
  const k = Math.floor(r() * 3), z = (k - 1) * 3.2, ph = k * 1.3;
  const f = (x: number) => Math.sin(x * 0.55 + ph) * (3.6 - k * 0.7) + Math.cos(x * 0.21 + ph) * 1.6;
  if (r() < 0.78) { const x = (r() - 0.5) * 19; return [x, f(x), z]; }
  const key = Math.floor(r() * 5), x = -8 + key * 4 + k * 0.6, a = r() * TAU, rr = 0.55;
  const dx = Math.cos(a), dy = Math.sin(a), m = 1 / (Math.abs(dx) + Math.abs(dy));
  return [x + dx * m * rr, f(x) + dy * m * rr, z];
};
/** Final cut: five editing tracks of clips with one playhead running through them. */
const timeline: Gen = (_, r) => {
  if (r() < 0.12) return [2, (r() - 0.5) * 12.5, 0.4];
  const track = Math.floor(r() * 5), y = (track - 2) * 2.4, clips = [[-9, -3.5, 1, 7], [-9.5, -1, 2.2, 8], [-8, 0, 3, 9], [-9, -4.5, -1, 6], [-7, -2, 4, 9]][track];
  const idx = Math.floor(r() * 2), a = clips[idx * 2], b = clips[idx * 2 + 1], per = r() * 2 * (b - a + 1.7);
  const w = b - a, h = 1.7;
  let x: number, yy: number;
  if (per < w) { x = a + per; yy = 0; } else if (per < w + h) { x = b; yy = per - w; } else if (per < 2 * w + h) { x = b - (per - w - h); yy = h; } else { x = a; yy = h - (per - 2 * w - h); }
  return [x, y + yy - h / 2, (r() - 0.5) * 0.3];
};

const gens: readonly Gen[] = [reel, storyboard, cone, curves, timeline];

export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(23 + g * 101);
    const out = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) out.set(gen(i, r), i * 3);
    return out;
  });
  const r = rng(11);
  const scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    scatter.set([(r() - 0.5) * 70, (r() - 0.5) * 44, (r() - 0.5) * 60 - 10], i * 3);
    seed[i] = r();
  }
  return { shapes: shapes as unknown as ShapeData["shapes"], scatter, seed };
}
