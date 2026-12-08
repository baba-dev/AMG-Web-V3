import { Geometry, Mesh, Program, type OGLRenderingContext, type Transform } from "ogl";
import { brandingBudget, brandingCameraAt, brandingRates, brandingView } from "@/lib/branding";
import type { Vec3 } from "@/lib/pillar-stage";
import type { StageConfig, StageScene } from "@/components/pillar-stage/webgl-stage";
import { rng } from "@/components/pillar-stage/scene-kit";
import { lineVertex } from "@/components/pillar-stage/stage-shaders";
import { identityFragment, identityVertex, strokeFragment } from "./shaders";

const POINTS = 1400;
const MARK_POINTS = 720;
const RING_R = 1.9;
const GAP_FROM = 0.1 * Math.PI, GAP_TO = 0.45 * Math.PI; // the ring is open between these angles (upper right)
const CELL = 1.8, PITCH = 2.2, CENTRE_SCALE = 0.38;
const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const arcAt = (u: number, r: number): [number, number, number] => { const th = GAP_TO + u * (2 * Math.PI + GAP_FROM - GAP_TO); return [Math.cos(th) * r, Math.sin(th) * r, 0]; };

/** Segments (pairs of vertices) of the mark: the open ring and its diagonal. aT runs 0..1 along them in order. */
function markSegments(): { position: Float32Array; t: Float32Array } {
  const pts: Vec3[] = [];
  const ARC = 90, DIAG = 20;
  for (let i = 0; i < ARC; i++) pts.push(arcAt(i / ARC, RING_R), arcAt((i + 1) / ARC, RING_R));
  for (let i = 0; i < DIAG; i++) { const a = -1.4 + (i / DIAG) * 2.8, b = -1.4 + ((i + 1) / DIAG) * 2.8; pts.push([a, a, 0], [b, b, 0]); }
  return { position: new Float32Array(pts.flat()), t: new Float32Array(pts.map((_, i) => Math.floor(i / 2) / (pts.length / 2))) };
}

/** Segments of the 3x3 module grid: four edges per cell, cells left to right then top to bottom. */
function gridSegments(): { position: Float32Array; t: Float32Array } {
  const pts: Vec3[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = (c - 1) * PITCH, y = (1 - r) * PITCH, h = CELL / 2;
    const corners: Vec3[] = [[x - h, y - h, 0], [x + h, y - h, 0], [x + h, y + h, 0], [x - h, y + h, 0]];
    for (let k = 0; k < 4; k++) pts.push(corners[k], corners[(k + 1) % 4]);
  }
  return { position: new Float32Array(pts.flat()), t: new Float32Array(pts.map((_, i) => Math.floor(i / 8) / 9 + (Math.floor(i / 2) % 4) / 36)) };
}

/** The Branding hero: a cloud of points assembles into the mark, then spreads into the identity grid as the reader scrolls. */
function build(gl: OGLRenderingContext, scene: Transform): StageScene {
  const rand = rng(41);
  const mark = new Float32Array(POINTS * 3), scatter = new Float32Array(POINTS * 3), grid = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS * 2);
  for (let i = 0; i < POINTS; i++) {
    let m: [number, number, number], g: Vec3, accent: number;
    if (i < MARK_POINTS) {
      const kind = i < 520 ? 0 : i < 690 ? 1 : 2;
      if (kind === 0) m = arcAt(rand(), RING_R + (rand() - 0.5) * 0.14);
      else if (kind === 1) { const d = -1.4 + rand() * 2.8; m = [d + (rand() - 0.5) * 0.1, d + (rand() - 0.5) * 0.1, 0]; }
      else m = [1.4 + (rand() - 0.5) * 0.3, 1.4 + (rand() - 0.5) * 0.3, 0];
      m[2] = (rand() - 0.5) * 0.2;
      g = [m[0] * CENTRE_SCALE, m[1] * CENTRE_SCALE, m[2]];
      accent = 1;
    } else {
      const angle = rand() * Math.PI * 2, r = 2.5 + rand() * 0.6;
      m = [Math.cos(angle) * r, Math.sin(angle) * r, (rand() - 0.5) * 0.8];
      let cell = Math.floor(rand() * 8); if (cell >= 4) cell++; // the 8 outer cells; the centre cell holds the shrunk mark
      const cx = ((cell % 3) - 1) * PITCH, cy = (1 - Math.floor(cell / 3)) * PITCH, h = CELL / 2;
      if (rand() < 0.12) g = [cx + (rand() - 0.5) * 0.5, cy + (rand() - 0.5) * 0.5, 0];
      else { const side = Math.floor(rand() * 4), u = (rand() - 0.5) * CELL; g = side === 0 ? [cx + u, cy - h, 0] : side === 1 ? [cx + h, cy + u, 0] : side === 2 ? [cx + u, cy + h, 0] : [cx - h, cy + u, 0]; }
      accent = rand() < 0.25 ? 0.5 : 0;
    }
    mark.set(m, i * 3); grid.set(g, i * 3);
    scatter.set([(rand() - 0.5) * 30, (rand() - 0.5) * 20, (rand() - 0.5) * 10 - 2], i * 3);
    seed.set([rand(), accent], i * 2);
  }
  const rates = { uDriftHz: { value: brandingRates.driftHz }, uMorphHz: { value: brandingRates.morphHz }, uShimmerHz: { value: brandingRates.shimmerHz } };
  const points = new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: mark }, aScatter: { size: 3, data: scatter }, aGrid: { size: 3, data: grid }, aSeed: { size: 2, data: seed } }),
    program: new Program(gl, { vertex: identityVertex, fragment: identityFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uIntro: { value: 0 }, uMorph: { value: 0 }, uScale: { value: 170 }, ...rates } }),
    mode: gl.POINTS, frustumCulled: false,
  });
  const strokes = (segs: { position: Float32Array; t: Float32Array }, fade: number) => new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: segs.position }, aT: { size: 1, data: segs.t } }),
    program: new Program(gl, { vertex: lineVertex, fragment: strokeFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uAssemble: { value: 0 }, uFade: { value: fade } } }),
    mode: gl.LINES, frustumCulled: false,
  });
  const markLines = strokes(markSegments(), 1), gridLines = strokes(gridSegments(), 1);
  for (const mesh of [gridLines, markLines, points]) mesh.setParent(scene);
  return {
    programs: [points.program, markLines.program, gridLines.program],
    clusters: [],
    update(seconds, smooth) {
      const intro = easeOut(Math.min(seconds / 2.8, 1)), morph = smoothstep(0.12, 0.85, smooth);
      points.program.uniforms.uIntro.value = intro;
      points.program.uniforms.uMorph.value = morph;
      markLines.program.uniforms.uAssemble.value = intro;
      markLines.program.uniforms.uFade.value = 1 - morph * 0.85;
      gridLines.program.uniforms.uAssemble.value = morph;
    },
  };
}

export const brandingStageConfig: StageConfig = {
  cameraAt: brandingCameraAt, pillarAt: () => -1, view: brandingView, budget: brandingBudget, declaredCounts: [], assembleEnd: 1, build,
};
