import { rng } from "@/components/pillar-stage/scene-kit";
import type { ShapeData } from "@/components/pillar-stage/morph-stage";

/** Deterministic point targets for the Constellation morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type V = [number, number, number];
type Gen = (i: number, r: () => number) => V;

/** Twelve nodes spread over a sphere (Fibonacci), one per specialism. */
const NODES: V[] = Array.from({ length: 12 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 12, rad = Math.sqrt(1 - y * y), a = i * 2.399963;
  return [Math.cos(a) * rad * 7, y * 6, Math.sin(a) * rad * 7];
});
/** Each node links to its two nearest neighbours. */
const EDGES: [number, number][] = (() => {
  const set = new Set<string>(), out: [number, number][] = [];
  NODES.forEach((p, i) => {
    NODES.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])] as const).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => {
      const key = Math.min(i, j) + "-" + Math.max(i, j);
      if (!set.has(key)) { set.add(key); out.push([i, j]); }
    });
  });
  return out;
})();

/** Opening: twelve glowing nodes joined by arcing links. */
const constellation: Gen = (_, r) => {
  if (r() < 0.4) {
    const n = NODES[Math.floor(r() * 12)], u = r() * TAU, v = Math.acos(2 * r() - 1), s = 0.95;
    return [n[0] + Math.sin(v) * Math.cos(u) * s, n[1] + Math.cos(v) * s, n[2] + Math.sin(v) * Math.sin(u) * s];
  }
  const [a, b] = EDGES[Math.floor(r() * EDGES.length)], t = r(), bulge = Math.sin(t * Math.PI) * 1.2;
  const p = NODES[a], q = NODES[b];
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + bulge, p[2] + (q[2] - p[2]) * t];
};
/** Creatives: three interlocking tilted rings, ideas overlapping. */
const orbits: Gen = (_, r) => {
  const k = Math.floor(r() * 3), a = r() * TAU, x = Math.cos(a) * 8, y = Math.sin(a) * 4.4;
  const rx = 0.5 + k * 0.62, ry = k * 1.05 - 1.05, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
  const y1 = y * cx, z1 = y * sx;
  return [x * cy + z1 * sy, y1, -x * sy + z1 * cy];
};
/** Campaigns: a three-armed spiral, reach spreading outward. */
const spiral: Gen = (_, r) => {
  const arm = Math.floor(r() * 3), t = r(), th = t * TAU * 1.15 + (arm * TAU) / 3, rad = 1 + t * 8.4;
  return [Math.cos(th) * rad + (r() - 0.5) * 0.35, Math.sin(th) * rad * 0.8 + (r() - 0.5) * 0.35, (r() - 0.5) * 2.4 + Math.sin(th * 1.5) * 1.2];
};
/** Development: a 4 x 4 x 4 lattice, turned so its depth reads. */
const lattice: Gen = (_, r) => {
  const axis = Math.floor(r() * 3), g = () => Math.floor(r() * 4) * 3.2 - 4.8;
  const p: V = [g(), g(), g()];
  p[axis] = (r() * 3 - 1.5) * 3.2;
  const cy = Math.cos(0.6), sy = Math.sin(0.6), cx = Math.cos(0.35), sx = Math.sin(0.35);
  const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
  return [x1, p[1] * cx - z1 * sx, p[1] * sx + z1 * cx];
};
/** One group: a bright hub with twelve spokes to a ring of nodes. */
const hub: Gen = (_, r) => {
  const q = r();
  if (q < 0.22) { const u = r() * TAU, v = Math.acos(2 * r() - 1); return [Math.sin(v) * Math.cos(u) * 1.7, Math.cos(v) * 1.7, Math.sin(v) * Math.sin(u) * 1.7]; }
  if (q < 0.4) { const k = Math.floor(r() * 12), a = (k * TAU) / 12, u = r() * TAU, v = Math.acos(2 * r() - 1); return [Math.cos(a) * 8 + Math.sin(v) * Math.cos(u) * 0.9, Math.sin(a) * 8 + Math.cos(v) * 0.9, Math.sin(v) * Math.sin(u) * 0.9]; }
  if (q < 0.8) { const k = Math.floor(r() * 12), a = (k * TAU) / 12, t = 0.2 + r() * 0.8; return [Math.cos(a) * 8 * t, Math.sin(a) * 8 * t, 0]; }
  const a = r() * TAU; return [Math.cos(a) * 8, Math.sin(a) * 8, 0];
};

const gens: readonly Gen[] = [constellation, orbits, spiral, lattice, hub];

export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(31 + g * 101);
    const out = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) out.set(gen(i, r), i * 3);
    return out;
  });
  const r = rng(13);
  const scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    scatter.set([(r() - 0.5) * 70, (r() - 0.5) * 44, (r() - 0.5) * 60 - 10], i * 3);
    seed[i] = r();
  }
  return { shapes: shapes as unknown as ShapeData["shapes"], scatter, seed };
}
