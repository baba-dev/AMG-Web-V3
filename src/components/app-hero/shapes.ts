import { rng } from "@/components/pillar-stage/scene-kit";
import type { ShapeData } from "@/components/pillar-stage/morph-stage";

/** Deterministic point targets for the Handset morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type V = [number, number, number];
type Gen = (i: number, r: () => number) => V;

/** Point on the outline of a rectangle centred at (cx, cy), at depth z. */
const rectEdge = (r: () => number, cx: number, cy: number, w: number, h: number, z: number): V => {
  const per = r() * 2 * (w + h);
  let x: number, y: number;
  if (per < w) { x = per; y = 0; } else if (per < w + h) { x = w; y = per - w; } else if (per < 2 * w + h) { x = w - (per - w - h); y = h; } else { x = 0; y = h - (per - 2 * w - h); }
  return [cx - w / 2 + x, cy - h / 2 + y, z];
};
/** Point inside a small disc. */
const dot = (r: () => number, cx: number, cy: number, rad: number, z: number): V => { const a = r() * TAU, d = Math.sqrt(r()) * rad; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d, z]; };

/** Opening: a handset with a notch, a home bar and three interface cards floating in front of it. */
const handset: Gen = (_, r) => {
  const q = r();
  if (q < 0.4) return rectEdge(r, 0, 0, 5.6, 11.2, 0);
  if (q < 0.47) return [-1 + r() * 2, 5.1, 0];
  if (q < 0.52) return [-1 + r() * 2, -5, 0];
  if (q < 0.66) return rectEdge(r, 0, 2.6, 4.2, 3, 0);
  const k = Math.floor(r() * 3), cx = [-5.8, 5.6, 4.6][k], cy = [2.4, 3.2, -3.4][k], w = [4, 3.6, 4.4][k], h = [2.6, 2.4, 2.8][k];
  if (q < 0.9) return rectEdge(r, cx, cy, w, h, 2.4 + k * 0.8);
  return [cx - w / 2 + 0.5 + r() * (w - 1), cy + h / 2 - 0.6, 2.4 + k * 0.8];
};
/** Map the task: a user, a decision and a goal joined by a flow with arrowheads. */
const flow: Gen = (_, r) => {
  const q = r();
  const boxes: [number, number, number, number][] = [[-7, 3, 3.6, 2.2], [0, 3, 3.6, 2.2], [7, 3, 3.6, 2.2], [-3.5, -3.8, 3.6, 2.2], [3.5, -3.8, 3.6, 2.2]];
  if (q < 0.42) { const [cx, cy, w, h] = boxes[Math.floor(r() * 5)]; return rectEdge(r, cx, cy, w, h, 0); }
  if (q < 0.55) { const a = r() * TAU, d = r() < 0.5 ? 1.25 : 0.55; return [Math.cos(a) * d, Math.sin(a) * d, 0]; }
  const links: [number, number, number, number][] = [[-5.2, 3, -1.8, 3], [1.8, 3, 5.2, 3], [7, 1.9, 3.5, -2.7], [0, 1.9, -3.5, -2.7], [-1.7, -3.8, 1.7, -3.8]];
  const [x0, y0, x1, y1] = links[Math.floor(r() * 5)], t = r();
  return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0];
};
/** Prototype early: three screens fanned in depth, each more finished than the last. */
const screens: Gen = (_, r) => {
  const k = Math.floor(r() * 3), cx = -5.4 + k * 5.4, z = -2.5 + k * 2.5, w = 4.6, h = 9, q = r();
  if (q < 0.4) return rectEdge(r, cx, 0, w, h, z);
  const rows = k + 1, row = Math.floor(r() * rows), y = h / 2 - 1.4 - row * 2.4;
  if (q < 0.75) return rectEdge(r, cx, y - 0.6, w - 1.2, 1.8, z);
  if (k === 2 && q < 0.9) return dot(r, cx, -h / 2 + 1.1, 0.55, z);
  return [cx - w / 2 + 0.6 + r() * (w - 1.2), h / 2 - 0.7, z];
};
/** Build and connect: a data store on the left joined by a cable to the handset, a payment card above. */
const connect: Gen = (_, r) => {
  const q = r();
  if (q < 0.34) { const d = Math.floor(r() * 3), y = -3 + d * 2.1, a = r() * TAU; return [-7 + Math.cos(a) * 2.6, y + Math.sin(a) * 0.8, Math.sin(a) * 1.4]; }
  if (q < 0.42) { const side = r() < 0.5 ? -1 : 1, y = -3 + r() * 4.2; return [-7 + side * 2.6, y, 0]; }
  if (q < 0.68) return rectEdge(r, 5.5, -0.5, 4.6, 8.6, 0);
  if (q < 0.8) return rectEdge(r, 5.5, 5, 4.2, 2.6, 0.5);
  const t = r(); return [-4.4 + t * 7.4, Math.sin(t * Math.PI) * 1.6 - 0.8 + Math.sin(t * 9) * 0.2, 0];
};
/** Every device: a grid of rounded app icons with a download arrow above it. */
const grid: Gen = (_, r) => {
  const q = r();
  if (q < 0.7) { const cx = Math.floor(r() * 4), cy = Math.floor(r() * 3); return rectEdge(r, (cx - 1.5) * 3.2, (cy - 1) * 3.2 - 1.2, 2.3, 2.3, 0); }
  if (q < 0.76) { const col = 1, row = 1; return [(col - 1.5) * 3.2 + (r() - 0.5) * 1.6, (row - 1) * 3.2 - 1.2 + (r() - 0.5) * 1.6, 0.3]; }
  if (q < 0.88) return [(r() - 0.5) * 0.35, 6.6 - r() * 4.2, 0.5];
  const side = r() < 0.5 ? -1 : 1, t = r(); return [side * t * 1.4, 2.4 + t * 1.4, 0.5];
};

const gens: readonly Gen[] = [handset, flow, screens, connect, grid];

export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(53 + g * 101);
    const out = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) out.set(gen(i, r), i * 3);
    return out;
  });
  const r = rng(17);
  const scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    scatter.set([(r() - 0.5) * 70, (r() - 0.5) * 44, (r() - 0.5) * 60 - 10], i * 3);
    seed[i] = r();
  }
  return { shapes: shapes as unknown as ShapeData["shapes"], scatter, seed };
}
