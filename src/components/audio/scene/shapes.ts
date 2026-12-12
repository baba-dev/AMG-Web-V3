import { rng } from "@/components/pillar-stage/scene-kit";

/** Deterministic point targets for the "Hear it." morph. Every shape fits inside `audioReach` of the origin. */
export const POINTS = 3600;
const TAU = Math.PI * 2;
export type Vec = [number, number, number];
type Gen = (i: number, r: () => number) => Vec;

/** Voice waveform: bars across the stage, each a vertical run of points. 41 bars from -9.6 to 9.6. */
export const WAVE_BARS = 41, WAVE_HALF_WIDTH = 9.6;
export function waveHeight(k: number): number {
  const u = k / (WAVE_BARS - 1);
  const envelope = Math.sin(Math.PI * u) ** 0.8;
  return 0.5 + 4.6 * envelope * Math.abs(Math.sin(k * 0.9) * 0.6 + Math.sin(k * 0.31 + 1) * 0.4);
}
/** Podcast timeline: four tracks (y) with clips (start x, length). */
export const TRACKS: readonly (readonly [number, readonly (readonly [number, number])[]])[] = [
  [4.6, [[-8.4, 5.6], [-1.4, 4], [4.2, 4.2]]],
  [1.6, [[-6.2, 4.6], [0.2, 8]]],
  [-1.6, [[-8.4, 3], [-4.2, 6], [2.8, 5.6]]],
  [-4.6, [[-7.2, 6.6], [0.8, 2.8], [4.6, 3.8]]],
];
export const CLIP_HEIGHT = 2.4;
/** Sound rippling outward from one source. */
export const RIPPLE_RINGS = [2.2, 4.6, 7, 9.4] as const;
/** Equalizer columns: centre x, height. Mirrored about the middle, highest in the centre. */
export const BARS: readonly (readonly [number, number])[] = [[-8.8, 2.6], [-6.6, 5], [-4.4, 7.4], [-2.2, 9.4], [0, 10.4], [2.2, 8.6], [4.4, 6.2], [6.6, 4], [8.8, 2.2]];
const BASE_Y = -5.6;

/** 0. The room: a slow spiral of points, like dust turning in a studio light. */
const field: Gen = (_, r) => {
  const arm = Math.floor(r() * 3), t = Math.pow(r(), 0.6), rad = 0.5 + t * 9.4;
  const a = arm * (TAU / 3) + t * 4.4 + (r() - 0.5) * 0.5 * (1 - t * 0.4);
  return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * (0.5 + (1 - t) * 1.6)];
};
/** 1. Voice: a waveform of mirrored bars on a centre line. */
const voice: Gen = (_, r) => {
  if (r() < 0.12) return [(r() * 2 - 1) * WAVE_HALF_WIDTH, (r() - 0.5) * 0.1, 0];
  const k = Math.floor(r() * WAVE_BARS), h = waveHeight(k);
  return [(k / (WAVE_BARS - 1) * 2 - 1) * WAVE_HALF_WIDTH + (r() - 0.5) * 0.16, (r() * 2 - 1) * h, (r() - 0.5) * 0.4];
};
/** 2. Stories: the tracks of an edit, each clip drawn as an outline with a thin waveform inside it. */
const tracks: Gen = (_, r) => {
  const [y, clips] = TRACKS[Math.floor(r() * TRACKS.length)];
  const [x0, len] = clips[Math.floor(r() * clips.length)];
  const w = r();
  if (w < 0.5) { const top = r() < 0.5 ? 1 : -1; return [x0 + r() * len, y + top * CLIP_HEIGHT / 2, (r() - 0.5) * 0.3]; }
  if (w < 0.6) { const side = r() < 0.5 ? 0 : len; return [x0 + side, y + (r() - 0.5) * CLIP_HEIGHT, 0]; }
  const x = x0 + r() * len;
  return [x, y + Math.sin(x * 2.3 + y) * 0.55 * Math.sin(Math.PI * (x - x0) / len), (r() - 0.5) * 0.3];
};
/** 3. Sound: ripples leaving a source, each ring broken into arcs so it reads as movement. */
const ripples: Gen = (_, r) => {
  if (r() < 0.14) { const a = r() * TAU, rad = 1.1 * Math.sqrt(r()); return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 0.5]; }
  const k = Math.floor(r() * RIPPLE_RINGS.length), arc = Math.floor(r() * 6), a = (arc / 6) * TAU + r() * (TAU / 6) * 0.78;
  const rad = RIPPLE_RINGS[k] + (r() - 0.5) * 0.1;
  return [Math.cos(a) * rad, Math.sin(a) * rad, (r() - 0.5) * 0.4];
};
/** 4. Identity: equalizer columns built from stacked rows, tallest in the middle. */
const bars: Gen = (i, r) => {
  if (r() < 0.06) return [(r() * 2 - 1) * 9.2, BASE_Y - 0.1, 0];
  const [cx, h] = BARS[i % BARS.length], row = Math.floor(r() * (h / 0.45));
  return [cx + (r() - 0.5) * 1.2, BASE_Y + row * 0.45 + (r() - 0.5) * 0.08, (r() - 0.5) * 0.4];
};

const gens: readonly Gen[] = [field, voice, tracks, ripples, bars];

export type ShapeData = { shapes: Float32Array[]; scatter: Float32Array; seed: Float32Array };
export function buildShapes(): ShapeData {
  const shapes = gens.map((gen, g) => {
    const r = rng(23 + g * 97);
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
  return { shapes, scatter, seed };
}
