import { rng } from "@/components/pillar-stage/scene-kit";
import type { ShapeData } from "@/components/pillar-stage/morph-stage";

/** Deterministic point targets for the Iris morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type Gen = (i: number, r: () => number) => [number, number, number];

/** Opening: a camera iris, hexagonal rings that turn slightly with depth, and six blade edges sweeping across them. */
const iris: Gen = (_, r) => {
  if (r() < 0.7) {
    const k = Math.floor(r() * 8), rad = 2.2 + k * 0.95, rot = k * 0.11, side = Math.floor(r() * 6), u = r();
    const a0 = rot + (side * TAU) / 6, a1 = rot + ((side + 1) * TAU) / 6;
    return [rad * ((1 - u) * Math.cos(a0) + u * Math.cos(a1)), rad * ((1 - u) * Math.sin(a0) + u * Math.sin(a1)), Math.sin(k) * 0.3];
  }
  const blade = Math.floor(r() * 6), t = r(), a0 = (blade * TAU) / 6, a1 = a0 + 0.9;
  const rad = 1.9 + t * 7.3, a = a0 + (a1 - a0) * t;
  return [Math.cos(a) * rad, Math.sin(a) * rad, 0.4];
};
/** Find the idea: a loose looping sketch line. */
const sketch: Gen = (_, r) => {
  const t = r() * TAU * 3;
  return [Math.sin(3 * t + 0.5) * 6.6 + Math.sin(7 * t) * 1.2 + (r() - 0.5) * 0.3, Math.cos(2 * t) * 5.8 + Math.cos(5 * t) * 1.1 + (r() - 0.5) * 0.3, Math.sin(5 * t + 1) * 4 + (r() - 0.5) * 0.3];
};
/** Make it real: six 16:9 frames stacked in depth, each smaller than the last. */
const frames: Gen = (_, r) => {
  const k = Math.floor(r() * 6), s = 1 - k * 0.12, w = 12 * s, h = 6.75 * s, per = r() * 2 * (w + h);
  let x: number, y: number;
  if (per < w) { x = per - w / 2; y = -h / 2; } else if (per < w + h) { x = w / 2; y = per - w - h / 2; }
  else if (per < 2 * w + h) { x = w / 2 - (per - w - h); y = h / 2; } else { x = -w / 2; y = h / 2 - (per - 2 * w - h); }
  return [x, y, 6 - k * 2.6];
};
/** Make it move: a film strip curling in a helix, rails with a frame divider at each step. */
const strip: Gen = (_, r) => {
  const rail = r() < 0.55, R = 6.5;
  let t: number, v: number;
  if (rail) { t = r(); v = r() < 0.5 ? -1.5 : 1.5; } else { t = (Math.floor(r() * 13) + 0) / 12; v = (r() - 0.5) * 3; }
  const a = t * TAU * 1.25 - 0.6;
  return [R * Math.cos(a), (t - 0.5) * 9 + v, R * Math.sin(a)];
};
/** Finish with intent: a lens barrel, rings narrowing toward a single bright disc. */
const lens: Gen = (_, r) => {
  if (r() < 0.15) { const a = r() * TAU, rad = Math.sqrt(r()) * 1.2; return [Math.cos(a) * rad, Math.sin(a) * rad, -8]; }
  const k = Math.floor(r() * 8), a = r() * TAU, rad = 7 - k * 0.55;
  return [Math.cos(a) * rad, Math.sin(a) * rad, 6 - k * 1.7];
};

const gens: readonly Gen[] = [iris, sketch, frames, strip, lens];

export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(17 + g * 101);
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
  return { shapes: shapes as unknown as ShapeData["shapes"], scatter, seed };
}
