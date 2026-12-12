import { Geometry, Mesh, Program, type OGLRenderingContext, type Transform } from "ogl";
import { audioBudget, audioCameraAt, audioMorphAt, audioRates, audioStageAt, audioView } from "@/lib/audio";
import type { StageConfig, StageScene } from "@/components/pillar-stage/webgl-stage";
import { lineVertex } from "@/components/pillar-stage/stage-shaders";
import { buildShapes, RIPPLE_RINGS, WAVE_HALF_WIDTH, type Vec } from "./shapes";
import { fieldFragment, fieldVertex, guideFragment } from "./shaders";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** 1 at `centre`, falling to 0 a little over half a shape either side. */
const bump = (m: number, centre: number) => clamp(1 - Math.abs(m - centre) / 0.7);

type Segments = { position: Float32Array; t: Float32Array };
const toSegments = (pts: Vec[], t: (i: number, n: number) => number): Segments => ({ position: new Float32Array(pts.flat()), t: new Float32Array(pts.map((_, i) => t(i, pts.length))) });

/** The ripple guides: four rings, drawn outward from the source. */
function rippleSegments(): Segments {
  const pts: Vec[] = [], N = 96;
  for (const r of RIPPLE_RINGS) for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2;
    pts.push([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(b) * r, Math.sin(b) * r, 0]);
  }
  return toSegments(pts, (i, n) => Math.floor(i / 2) / (n / 2));
}

/** The wave guide: a smooth line through the waveform's bars. aT runs along x so light travels with the voice. */
function waveSegments(): Segments {
  const pts: Vec[] = [], ts: number[] = [], N = 120;
  const y = (u: number) => Math.sin(u * Math.PI * 9) * 2.4 * Math.sin(Math.PI * u) ** 1.2;
  for (let i = 0; i < N; i++) for (const u of [i / N, (i + 1) / N]) { pts.push([(u * 2 - 1) * WAVE_HALF_WIDTH, y(u), 0]); ts.push(u); }
  return { position: new Float32Array(pts.flat()), t: new Float32Array(ts) };
}

/** "Hear it.": one point field that morphs through the four sound stages, with wave and ripple guides that draw in on their stage. */
function build(gl: OGLRenderingContext, scene: Transform): StageScene {
  const { shapes, scatter, seed } = buildShapes();
  const fieldProgram = new Program(gl, {
    vertex: fieldVertex, fragment: fieldFragment, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uMorph: { value: 0 }, uAssemble: { value: 0 }, uScale: { value: 180 }, uDriftHz: { value: audioRates.driftHz }, uShimmerHz: { value: audioRates.shimmerHz } },
  });
  const field = new Mesh(gl, {
    geometry: new Geometry(gl, {
      position: { size: 3, data: shapes[0] }, aP1: { size: 3, data: shapes[1] }, aP2: { size: 3, data: shapes[2] },
      aP3: { size: 3, data: shapes[3] }, aP4: { size: 3, data: shapes[4] }, aScatter: { size: 3, data: scatter }, aSeed: { size: 1, data: seed },
    }),
    program: fieldProgram, mode: gl.POINTS, frustumCulled: false,
  });
  const guides = (segs: Segments, flow: number) => new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: segs.position }, aT: { size: 1, data: segs.t } }),
    program: new Program(gl, { vertex: lineVertex, fragment: guideFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uAssemble: { value: 0 }, uFade: { value: 0 }, uFlow: { value: flow }, uFlowHz: { value: audioRates.flowHz } } }),
    mode: gl.LINES, frustumCulled: false,
  });
  const ripple = guides(rippleSegments(), 0), wave = guides(waveSegments(), 1);
  for (const mesh of [ripple, wave, field]) mesh.setParent(scene);

  return {
    programs: [ripple.program, wave.program, fieldProgram],
    clusters: [],
    update(time, smooth, assemble) {
      // The opening assembles by itself in the first moments; scrolling can only bring it forward, never undo it.
      const intro = clamp((time - 0.15) / 2.6), arrive = Math.max(assemble, intro * intro * (3 - 2 * intro));
      fieldProgram.uniforms.uAssemble.value = arrive;
      const m = audioMorphAt(smooth);
      fieldProgram.uniforms.uMorph.value = m;
      // Each guide belongs to its stage: it draws in as the shape forms and fades as the next one takes over.
      for (const [mesh, centre] of [[wave, 1], [ripple, 3]] as const) {
        const v = bump(m, centre);
        mesh.program.uniforms.uFade.value = v * 0.9;
        mesh.program.uniforms.uAssemble.value = clamp(v * 1.5);
      }
      fieldProgram.uniforms.uScale.value = 160 + 40 * clamp(m / 5);
    },
  };
}

export const audioStageConfig: StageConfig = {
  cameraAt: audioCameraAt, pillarAt: audioStageAt, view: audioView, budget: audioBudget,
  declaredCounts: [], assembleEnd: 0.09, build,
};
