import { rng } from "@/components/pillar-stage/scene-kit";
import type { ShapeData } from "@/components/pillar-stage/morph-stage";

/** Deterministic point targets for the Arrival morph. Every shape fits roughly a radius-10 volume around the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
type V = [number, number, number];
type Gen = (i: number, r: () => number) => V;

/** Opening: a location pin (a ring with a stem and a core) floating over a faint ground disc. */
const pin: Gen = (_, r) => {
  const q = r();
  if (q < 0.5) { const a = r() * TAU, rad = 4.2 + (r() - 0.5) * 0.5; return [Math.cos(a) * rad, 3 + Math.sin(a) * rad, (r() - 0.5) * 0.8]; }
  if (q < 0.68) { const u = r() * TAU, v = Math.acos(2 * r() - 1); return [Math.sin(v) * Math.cos(u) * 1.5, 3 + Math.cos(v) * 1.5, Math.sin(v) * Math.sin(u) * 1.5]; }
  if (q < 0.82) { const t = r(); return [Math.cos(r() * TAU) * (1 - t) * 3.2, 3 - 4.2 - t * 4.4, Math.sin(r() * TAU) * (1 - t) * 0.6]; }
  const a = r() * TAU, rad = Math.sqrt(r()) * 8;
  return [Math.cos(a) * rad, -8 + (r() - 0.5) * 0.2, Math.sin(a) * rad * 0.5];
};
/** Coast: a curving shoreline with three rows of waves out to sea and a scatter of land points behind it. */
const coast: Gen = (_, r) => {
  const x = (r() * 2 - 1) * 10;
  const shore = Math.sin(x * 0.45) * 2.2 + x * 0.25;
  if (r() < 0.3) return [x, shore + 0.8 + r() * 4.5, (r() - 0.5) * 3];
  if (r() < 0.25) return [x, shore + (r() - 0.5) * 0.35, (r() - 0.5) * 1.4];
  const row = Math.floor(r() * 3);
  return [x, shore - 1.2 - row * 1.5 + Math.sin(x * 1.6 + row * 1.7) * 0.35, (r() - 0.5) * 3];
};
/** Street: a perspective grid of roads with one bright junction marked by a small ring. */
const streets: Gen = (_, r) => {
  const q = r();
  if (q < 0.12) { const a = r() * TAU; return [1.5 + Math.cos(a) * 0.9, -0.5 + Math.sin(a) * 0.9, 0.2]; }
  const horizontal = r() < 0.5, line = Math.floor(r() * 6), t = (r() * 2 - 1) * 9.5;
  const off = line * 3.1 - 7.75 + Math.sin(line * 1.9) * 0.5;
  const p: V = horizontal ? [t, off * 0.7, 0] : [off, t * 0.7, 0];
  const cy = Math.cos(0.5), sy = Math.sin(0.5), cx = Math.cos(0.5), sx = Math.sin(0.5);
  const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
  return [x1, p[1] * cx - z1 * sx, p[1] * sx + z1 * cx];
};
/** A time: a ruler of ticks with one tall, highlighted tick, the meeting slot. */
const time: Gen = (_, r) => {
  const tick = Math.floor(r() * 41), x = (tick - 20) * 0.5, tall = tick % 5 === 0;
  const hi = tick === 26;
  const len = hi ? 6.5 : tall ? 3.4 : 1.8;
  return [x + (r() - 0.5) * 0.08, -2 + r() * len, (r() - 0.5) * 0.4];
};
/** Say hello: concentric ripples spreading from a bright core, a sent message. */
const ripples: Gen = (_, r) => {
  if (r() < 0.15) { const u = r() * TAU, v = Math.acos(2 * r() - 1), s = 1.3; return [Math.sin(v) * Math.cos(u) * s, Math.cos(v) * s, Math.sin(v) * Math.sin(u) * s]; }
  const ring = 1 + Math.floor(r() * 4), a = r() * TAU, rad = ring * 2.3;
  return [Math.cos(a) * rad, Math.sin(a) * rad * 0.85, (r() - 0.5) * 0.6 - ring * 0.5];
};

const gens: readonly Gen[] = [pin, coast, streets, time, ripples];

export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(47 + g * 89);
    const out = new Float32Array(POINTS * 3);
    for (let i = 0; i < POINTS; i++) out.set(gen(i, r), i * 3);
    return out;
  });
  const r = rng(29);
  const scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS);
  for (let i = 0; i < POINTS; i++) {
    scatter.set([(r() - 0.5) * 70, (r() - 0.5) * 44, (r() - 0.5) * 60 - 10], i * 3);
    seed[i] = r();
  }
  return { shapes: shapes as unknown as ShapeData["shapes"], scatter, seed };
}
