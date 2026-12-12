import { Geometry, Mesh, Program, type OGLRenderingContext, type Transform } from "ogl";
import { digitalAdvertisingBudget, digitalAdvertisingCameraAt, digitalAdvertisingRates, digitalAdvertisingView } from "@/lib/digital-advertising";
import type { Vec3 } from "@/lib/pillar-stage";
import type { StageConfig, StageScene } from "@/components/pillar-stage/webgl-stage";
import { rng } from "@/components/pillar-stage/scene-kit";
import { lineVertex } from "@/components/pillar-stage/stage-shaders";
import { aimFragment, audienceFragment, audienceVertex } from "./shaders";

const POINTS = 1600;
const RING_POINTS = 230, BEAM_POINTS = 480; // the rest are the audience halo that flows into the frames
const RETICLE: readonly [number, number] = [-2.2, 0];
const RING_R = 0.9;
const BEAM_FROM = RETICLE[0] + RING_R + 0.05, BEAM_TO = 0.9, BEAM_HALF_END = 0.5;
/** The advertising-frame column: banner, square, tall and narrow, each as centre x, centre y, width, height. */
const FRAMES: readonly (readonly [number, number, number, number])[] = [
  [2.1, 2.3, 2.0, 1.1], [2.1, 0.55, 2.0, 2.0], [1.5, -1.65, 1.0, 1.5], [2.7, -1.65, 0.9, 1.5],
];
const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const easeOut = (t: number) => 1 - (1 - t) ** 3;

type Segments = { position: Float32Array; t: Float32Array };
const toSegments = (pts: Vec3[]): Segments => ({ position: new Float32Array(pts.flat()), t: new Float32Array(pts.map((_, i) => Math.floor(i / 2) / (pts.length / 2))) });

/** The targeting reticle: an open ring and four ticks. */
function reticleSegments(): Segments {
  const pts: Vec3[] = [], N = 72, [cx, cy] = RETICLE;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * RING_R, cy + Math.sin(a) * RING_R, 0], [cx + Math.cos(b) * RING_R, cy + Math.sin(b) * RING_R, 0]);
  }
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    pts.push([cx + Math.cos(a) * (RING_R + 0.12), cy + Math.sin(a) * (RING_R + 0.12), 0], [cx + Math.cos(a) * (RING_R + 0.38), cy + Math.sin(a) * (RING_R + 0.38), 0]);
  }
  return toSegments(pts);
}

/** The beam: a centre line plus two edges that open from the reticle toward the frames. aT runs along x so the light band travels to the frames. */
function beamSegments(): Segments {
  const pts: Vec3[] = [], N = 28, ts: number[] = [];
  for (const side of [0, 1, -1]) {
    for (let i = 0; i < N; i++) {
      for (const u of [i / N, (i + 1) / N]) {
        const x = BEAM_FROM + u * (BEAM_TO - BEAM_FROM);
        pts.push([x, side * (0.1 + u * (BEAM_HALF_END - 0.1)), 0]);
        ts.push(u);
      }
    }
  }
  return { position: new Float32Array(pts.flat()), t: new Float32Array(ts) };
}

/** Outlines of the four frames, in order, so they draw one after another. */
function frameSegments(): Segments {
  const pts: Vec3[] = [];
  for (const [cx, cy, w, h] of FRAMES) {
    const hw = w / 2, hh = h / 2;
    const c: Vec3[] = [[cx - hw, cy - hh, 0], [cx + hw, cy - hh, 0], [cx + hw, cy + hh, 0], [cx - hw, cy + hh, 0]];
    for (let k = 0; k < 4; k++) pts.push(c[k], c[(k + 1) % 4]);
  }
  return toSegments(pts);
}

/** The Digital Advertising hero: scattered audience points gather into a reticle and beam, then flow into a column of ad frames as the reader scrolls. */
function build(gl: OGLRenderingContext, scene: Transform): StageScene {
  const rand = rng(53);
  const aim = new Float32Array(POINTS * 3), scatter = new Float32Array(POINTS * 3), frame = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS * 2);
  const perimeter = FRAMES.map(([, , w, h]) => 2 * (w + h)), total = perimeter.reduce((a, b) => a + b, 0);
  const onFrame = (): Vec3 => {
    let pick = rand() * total, i = 0;
    while (pick > perimeter[i]) { pick -= perimeter[i]; i++; }
    const [cx, cy, w, h] = FRAMES[i];
    if (rand() < 0.1) return [cx + (rand() - 0.5) * w * 0.9, cy + (rand() - 0.5) * h * 0.9, 0]; // a few points fill the frame
    const side = Math.floor(rand() * 4), u = rand() - 0.5;
    return side === 0 ? [cx + u * w, cy - h / 2, 0] : side === 1 ? [cx + w / 2, cy + u * h, 0] : side === 2 ? [cx + u * w, cy + h / 2, 0] : [cx - w / 2, cy + u * h, 0];
  };
  for (let i = 0; i < POINTS; i++) {
    let m: Vec3, f: Vec3, accent: number;
    if (i < RING_POINTS) {
      const a = rand() * Math.PI * 2, r = RING_R + (rand() - 0.5) * 0.08;
      m = [RETICLE[0] + Math.cos(a) * r, RETICLE[1] + Math.sin(a) * r, (rand() - 0.5) * 0.2];
      f = m; accent = 1;
    } else if (i < RING_POINTS + BEAM_POINTS) {
      const u = rand(), x = BEAM_FROM + u * (BEAM_TO - BEAM_FROM), half = 0.1 + u * (BEAM_HALF_END - 0.1);
      m = [x, (rand() - 0.5) * 2 * half * 0.8, (rand() - 0.5) * 0.2];
      f = m; accent = 0.75;
    } else {
      const a = rand() * Math.PI * 2, r = 1.5 + rand() * 1.1;
      m = [RETICLE[0] + Math.cos(a) * r, RETICLE[1] + Math.sin(a) * r * 0.9, (rand() - 0.5) * 0.8];
      const q = onFrame(); f = [q[0], q[1], (rand() - 0.5) * 0.1];
      accent = rand() < 0.25 ? 0.5 : 0;
    }
    aim.set(m, i * 3); frame.set(f, i * 3);
    scatter.set([(rand() - 0.5) * 30, (rand() - 0.5) * 20, (rand() - 0.5) * 10 - 2], i * 3);
    seed.set([rand(), accent], i * 2);
  }
  const rates = { uDriftHz: { value: digitalAdvertisingRates.driftHz }, uShimmerHz: { value: digitalAdvertisingRates.shimmerHz } };
  const points = new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: aim }, aScatter: { size: 3, data: scatter }, aFrame: { size: 3, data: frame }, aSeed: { size: 2, data: seed } }),
    program: new Program(gl, { vertex: audienceVertex, fragment: audienceFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uIntro: { value: 0 }, uMorph: { value: 0 }, uScale: { value: 170 }, uPointer: { value: [0, 0, 0] }, ...rates } }),
    mode: gl.POINTS, frustumCulled: false,
  });
  const strokes = (segs: Segments, flow: number) => new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: segs.position }, aT: { size: 1, data: segs.t } }),
    program: new Program(gl, { vertex: lineVertex, fragment: aimFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uAssemble: { value: 0 }, uFade: { value: 1 }, uFlow: { value: flow }, uFlowHz: { value: digitalAdvertisingRates.flowHz } } }),
    mode: gl.LINES, frustumCulled: false,
  });
  const reticleLines = strokes(reticleSegments(), 0), beamLines = strokes(beamSegments(), 1), frameLines = strokes(frameSegments(), 0);
  for (const mesh of [frameLines, beamLines, reticleLines, points]) mesh.setParent(scene);

  // A fine pointer draws nearby audience points toward it. Screen position maps to scene units through the hero's fixed framing (camera near z 16, fov 40, shiftX).
  const fine = typeof matchMedia === "function" && matchMedia("(pointer:fine)").matches;
  const target = { x: 0, y: 0, on: 0 }, eased = { x: 0, y: 0, on: 0 };
  const onMove = (e: PointerEvent) => {
    const halfH = 16 * Math.tan((digitalAdvertisingView.fovDeg * Math.PI) / 360), halfW = halfH * (innerWidth / Math.max(innerHeight, 1));
    target.x = ((e.clientX / innerWidth) * 2 - 1 + digitalAdvertisingView.shiftX) * halfW;
    target.y = -((e.clientY / innerHeight) * 2 - 1) * halfH; target.on = 1;
  };
  const onLeave = () => { target.on = 0; };
  if (fine) { window.addEventListener("pointermove", onMove, { passive: true }); document.documentElement.addEventListener("pointerleave", onLeave); }

  return {
    programs: [points.program, reticleLines.program, beamLines.program, frameLines.program],
    clusters: [],
    update(seconds, smooth) {
      const intro = easeOut(Math.min(seconds / 2.8, 1)), morph = smoothstep(0.15, 0.85, smooth);
      eased.x += (target.x - eased.x) * 0.12; eased.y += (target.y - eased.y) * 0.12; eased.on += (target.on - eased.on) * 0.08;
      points.program.uniforms.uIntro.value = intro;
      points.program.uniforms.uMorph.value = morph;
      points.program.uniforms.uPointer.value = [eased.x, eased.y, eased.on * (1 - morph * 0.7)];
      reticleLines.program.uniforms.uAssemble.value = intro;
      beamLines.program.uniforms.uAssemble.value = intro;
      beamLines.program.uniforms.uFade.value = 1 - morph * 0.4;
      frameLines.program.uniforms.uAssemble.value = morph;
    },
    dispose() { window.removeEventListener("pointermove", onMove); document.documentElement.removeEventListener("pointerleave", onLeave); },
  };
}

export const digitalAdvertisingStageConfig: StageConfig = {
  cameraAt: digitalAdvertisingCameraAt, pillarAt: () => -1, view: digitalAdvertisingView, budget: digitalAdvertisingBudget, declaredCounts: [], assembleEnd: 1, build,
};
