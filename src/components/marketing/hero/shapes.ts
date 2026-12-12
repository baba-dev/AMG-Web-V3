import { rng } from "@/components/pillar-stage/scene-kit";
import type { ShapeData } from "@/components/pillar-stage/morph-stage";

/** Deterministic point targets for the Signal Echo morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type Gen = (i: number, r: () => number) => [number, number, number];

const RINGS = 12;
const rings: Gen = (_, r) => {
  const k = Math.floor(r() * RINGS), a = r() * TAU, rad = 1.3 + k * 0.78 + (r() - 0.5) * 0.08;
  return [Math.cos(a) * rad, Math.sin(a) * rad, Math.sin(a * 3 + k) * 0.35];
};
const sphere: Gen = (i, r) => {
  const y = 1 - ((i + 0.5) / POINTS) * 2, rad = Math.sqrt(1 - y * y), a = i * 2.399963;
  const s = 7.4 + (r() - 0.5) * 0.35;
  return [Math.cos(a) * rad * s, y * s, Math.sin(a) * rad * s];
};
const ribbon: Gen = (_, r) => {
  const t = r() * TAU, u = r() * TAU, tube = 0.55 + 0.35 * Math.sin(t * 3);
  const rr = 2 + Math.cos(3 * t), cx = rr * Math.cos(2 * t), cy = rr * Math.sin(2 * t), cz = -Math.sin(3 * t);
  const k = 2.35;
  return [k * cx + tube * Math.cos(u) * 1.2, k * cy + tube * Math.sin(u) * 1.2, k * cz * 1.6 + tube * Math.cos(u + t)];
};
const screens: Gen = (i, r) => {
  const which = i % 3, x0 = [-6.4, 0, 6.4][which], z0 = [3, -3, 3][which], y0 = [-0.8, 1.4, -0.8][which];
  const w = 3.8, h = 7.6;
  if (r() < 0.62) { // rounded frame
    const side = r() * 2 * (w + h);
    let px: number, py: number;
    if (side < w) { px = side - w / 2; py = -h / 2; } else if (side < w + h) { px = w / 2; py = side - w - h / 2; }
    else if (side < 2 * w + h) { px = w / 2 - (side - w - h); py = h / 2; } else { px = -w / 2; py = h / 2 - (side - 2 * w - h); }
    return [x0 + px, y0 + py, z0];
  }
  const bar = Math.floor(r() * 6), len = 0.5 + ((bar * 7) % 5) * 0.45; // content lines
  return [x0 - w / 2 + 0.5 + r() * len, y0 + h / 2 - 1.1 - bar * 1.05, z0 + 0.01];
};
const echo: Gen = (_, r) => {
  const arm = Math.floor(r() * 4), t = Math.pow(r(), 0.7), rad = 0.8 + t * 9.6;
  const a = arm * (TAU / 4) + t * 5.2 + (r() - 0.5) * 0.22 * (1 - t * 0.5);
  return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 1.4];
};

const gens: readonly Gen[] = [rings, sphere, ribbon, screens, echo];

export function buildShapes(): ShapeData {
  const shapes = gens.map(gen => {
    const r = rng(11 + gens.indexOf(gen) * 101);
    const out = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) out.set(gen(i, r), i * 3);
    return out;
  });
  const r = rng(5);
  const scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    scatter.set([(r() - 0.5) * 70, (r() - 0.5) * 44, (r() - 0.5) * 60 - 10], i * 3);
    seed[i] = r();
  }
  return { shapes: shapes as unknown as ShapeData["shapes"], scatter, seed };
}
