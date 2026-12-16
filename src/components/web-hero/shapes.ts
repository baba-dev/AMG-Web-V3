import { rng } from "@/components/pillar-stage/scene-kit";
import type { ShapeData } from "@/components/pillar-stage/morph-stage";

/** Deterministic point targets for the Wireframe morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type V = [number, number, number];
type Gen = (i: number, r: () => number) => V;

/** Point on the outline of an axis-aligned rectangle centred at (cx, cy), at depth z. */
const rectEdge = (r: () => number, cx: number, cy: number, w: number, h: number, z: number): V => {
  const per = r() * 2 * (w + h);
  let x: number, y: number;
  if (per < w) { x = per; y = 0; } else if (per < w + h) { x = w; y = per - w; } else if (per < 2 * w + h) { x = w - (per - w - h); y = h; } else { x = 0; y = h - (per - 2 * w - h); }
  return [cx - w / 2 + x, cy - h / 2 + y, z];
};

/** Opening: three browser windows stacked in depth, each with a title bar, dots and a content block. */
const windows: Gen = (_, r) => {
  const k = Math.floor(r() * 3), cx = (k - 1) * -1.6, cy = (k - 1) * 1.1, z = 3 - k * 3.2, w = 12, h = 7.6, q = r();
  if (q < 0.55) return rectEdge(r, cx, cy, w, h, z);
  if (q < 0.7) return [cx - w / 2 + r() * w, cy + h / 2 - 1.3, z];
  if (q < 0.8) { const d = Math.floor(r() * 3), a = r() * TAU; return [cx - w / 2 + 0.8 + d * 0.8 + Math.cos(a) * 0.22, cy + h / 2 - 0.65 + Math.sin(a) * 0.22, z]; }
  return rectEdge(r, cx - 2, cy - 1.2, 5, 3, z);
};
/** Shape the site: a sitemap, one home page branching into pages and sub-pages. */
const sitemap: Gen = (_, r) => {
  const nodes: V[] = [[0, 6, 0], [-6, 1, 0], [0, 1, 0], [6, 1, 0], [-8, -4.5, 0], [-4, -4.5, 0], [-1.6, -4.5, 0], [1.6, -4.5, 0], [6, -4.5, 0]];
  const links: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [2, 7], [3, 8]];
  if (r() < 0.45) { const n = nodes[Math.floor(r() * nodes.length)], a = r() * TAU, rad = r() < 0.5 ? 0.9 : 0.5; return [n[0] + Math.cos(a) * rad, n[1] + Math.sin(a) * rad, (r() - 0.5) * 0.4]; }
  const [a, b] = links[Math.floor(r() * links.length)], A = nodes[a], B = nodes[b], mid = (A[1] + B[1]) / 2, t = r();
  if (t < 0.34) return [A[0], A[1] + (mid - A[1]) * (t / 0.34), 0];
  if (t < 0.67) return [A[0] + (B[0] - A[0]) * ((t - 0.34) / 0.33), mid, 0];
  return [B[0], mid + (B[1] - mid) * ((t - 0.67) / 0.33), 0];
};
/** Design and build: desktop, tablet and phone outlines, each with a layout grid inside. */
const devices: Gen = (_, r) => {
  const q = r();
  const spec: [number, number, number, number][] = [[-3.4, 0.4, 10, 6.4], [4.6, -0.6, 3.8, 5.2], [8.2, -1.4, 2.1, 4]];
  const d = q < 0.5 ? 0 : q < 0.8 ? 1 : 2, [cx, cy, w, h] = spec[d];
  if (r() < 0.62) return rectEdge(r, cx, cy, w, h, d * 0.6);
  const col = Math.floor(r() * 2), gx = cx - w / 2 + 0.5 + col * (w * 0.5), gw = w * 0.5 - 0.7, row = Math.floor(r() * 3);
  return rectEdge(r, gx + gw / 2, cy - h / 2 + 0.9 + row * (h / 3.4) + (h / 3.4) / 2, gw, h / 3.4 - 0.4, d * 0.6);
};
/** Stores and languages: a globe of meridians and parallels. */
const globe: Gen = (_, r) => {
  const R = 7;
  if (r() < 0.5) { const m = Math.floor(r() * 8), a = r() * TAU, lon = (m * Math.PI) / 8; return [R * Math.cos(a) * Math.cos(lon), R * Math.sin(a), R * Math.cos(a) * Math.sin(lon)]; }
  const lat = (Math.floor(r() * 7) - 3) * 0.38, a = r() * TAU;
  return [R * Math.cos(lat) * Math.cos(a), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(a)];
};
/** Launch and care: a speed gauge, tick ring, arc and needle. */
const gauge: Gen = (_, r) => {
  const q = r(), a0 = Math.PI * 0.85, span = Math.PI * 1.3;
  if (q < 0.4) { const a = a0 + r() * span, rad = 8 + (r() - 0.5) * 0.3; return [Math.cos(a) * rad, -Math.sin(a) * rad + 0.5, (r() - 0.5) * 0.6]; }
  if (q < 0.6) { const k = Math.floor(r() * 14), a = a0 + (k / 13) * span, t = r(); const rad = 8 - t * 1.5; return [Math.cos(a) * rad, -Math.sin(a) * rad + 0.5, 0]; }
  if (q < 0.82) { const t = r(), a = a0 + span * 0.72; return [Math.cos(a) * t * 6.2, -Math.sin(a) * t * 6.2 + 0.5, 0.3]; }
  const a = r() * TAU, rad = Math.sqrt(r()) * 1.1; return [Math.cos(a) * rad, Math.sin(a) * rad + 0.5, 0.3];
};

const gens: readonly Gen[] = [windows, sitemap, devices, globe, gauge];

export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(41 + g * 101);
    const out = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) out.set(gen(i, r), i * 3);
    return out;
  });
  const r = rng(15);
  const scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    scatter.set([(r() - 0.5) * 70, (r() - 0.5) * 44, (r() - 0.5) * 60 - 10], i * 3);
    seed[i] = r();
  }
  return { shapes: shapes as unknown as ShapeData["shapes"], scatter, seed };
}
