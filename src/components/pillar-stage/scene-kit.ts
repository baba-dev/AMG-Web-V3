import { Geometry, type OGLRenderingContext } from "ogl";
import type { Vec3 } from "@/lib/pillar-stage";

/** Small deterministic random generator (mulberry32): scenes look identical on every load. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Catmull-Rom curve sampled at `samples` points. The curve passes through controls[1..n-2]; the first and last control only shape the ends. */
export function catmullRomPoints(controls: readonly Vec3[], samples: number): Vec3[] {
  const out: Vec3[] = [];
  const segs = controls.length - 3;
  for (let s = 0; s < samples; s++) {
    const u = (s / (samples - 1)) * segs, i = Math.min(Math.floor(u), segs - 1), t = u - i;
    const [p0, p1, p2, p3] = [controls[i], controls[i + 1], controls[i + 2], controls[i + 3]];
    out.push([0, 1, 2].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t ** 3)) as unknown as Vec3);
  }
  return out;
}

/** One camera-facing quad: centre, size, and four per-quad shader parameters (phase, kind, shape, extra). */
export type Quad = { c: Vec3; size: readonly [number, number]; phase: number; kind: number; shape: number; extra?: number };
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;

/** Batches quads into one indexed geometry (attributes: position, aCorner, aSize, aMisc), so a whole motif is one draw call. */
export function quadGeometry(gl: OGLRenderingContext, quads: readonly Quad[]): Geometry {
  const n = quads.length;
  const position = new Float32Array(n * 12), corner = new Float32Array(n * 8), size = new Float32Array(n * 8), misc = new Float32Array(n * 16);
  const index = new Uint16Array(n * 6);
  quads.forEach((q, i) => {
    for (let v = 0; v < 4; v++) {
      position.set(q.c, (i * 4 + v) * 3);
      corner.set(CORNERS[v], (i * 4 + v) * 2);
      size.set(q.size, (i * 4 + v) * 2);
      misc.set([q.phase, q.kind, q.shape, q.extra ?? 0], (i * 4 + v) * 4);
    }
    index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  });
  return new Geometry(gl, {
    position: { size: 3, data: position }, aCorner: { size: 2, data: corner }, aSize: { size: 2, data: size },
    aMisc: { size: 4, data: misc }, index: { data: index },
  });
}
