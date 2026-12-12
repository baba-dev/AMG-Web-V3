import { Geometry, Mesh, Program, type OGLRenderingContext, type Transform } from "ogl";
import type { SceneBudget, SceneView, CameraPose } from "@/lib/pillar-stage";
import type { StageConfig, StageScene } from "./webgl-stage";
import { fieldFragment, fieldVertex, ringFragment, ringVertex } from "./morph-shaders";

/** Point targets for the morph: the opening shape, four stage shapes (a stage's shape is `shapes[i + 1]`), and the scatter start. */
export type ShapeData = { shapes: readonly [Float32Array, Float32Array, Float32Array, Float32Array, Float32Array]; scatter: Float32Array; seed: Float32Array };

const RINGS = 14, SEGMENTS = 96;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

type MorphOptions = {
  cameraAt: (p: number) => CameraPose; stageAt: (p: number) => number; morphAt: (p: number) => number;
  view: SceneView; budget: SceneBudget; shapes: () => ShapeData;
  /** Drifting broadcast rings in the opening and the pull-back (a Marketing motif). */
  rings?: boolean;
};

/**
 * One point field that morphs between five shapes as the page scrolls (uMorph 0..5; 5 returns to the opening shape).
 * A page supplies its shapes, camera and timing; this owns the shaders, the intro and the per-frame uniforms.
 */
export function makeMorphStageConfig(options: MorphOptions): StageConfig {
  function build(gl: OGLRenderingContext, scene: Transform): StageScene {
    const { shapes, scatter, seed } = options.shapes();
    const fieldProgram = new Program(gl, {
      vertex: fieldVertex, fragment: fieldFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uMorph: { value: 0 }, uAssemble: { value: 0 }, uRot: { value: 0 }, uScale: { value: 180 } },
    });
    const field = new Mesh(gl, {
      geometry: new Geometry(gl, {
        position: { size: 3, data: shapes[0] }, aP1: { size: 3, data: shapes[1] }, aP2: { size: 3, data: shapes[2] },
        aP3: { size: 3, data: shapes[3] }, aP4: { size: 3, data: shapes[4] }, aScatter: { size: 3, data: scatter }, aSeed: { size: 1, data: seed },
      }),
      program: fieldProgram, mode: gl.POINTS, frustumCulled: false,
    });
    const programs: Program[] = [fieldProgram];
    let ringProgram: Program | null = null;
    if (options.rings) {
      // Rings as independent segments: x = angle, y = the ring's phase around the drift cycle.
      const ringData = new Float32Array(RINGS * SEGMENTS * 2 * 3);
      let n = 0;
      for (let k = 0; k < RINGS; k++) for (let s = 0; s < SEGMENTS; s++) for (const a of [s, s + 1]) { ringData.set([(a / SEGMENTS) * Math.PI * 2, k / RINGS, 0], n); n += 3; }
      ringProgram = new Program(gl, {
        vertex: ringVertex, fragment: ringFragment, transparent: true, depthTest: false, depthWrite: false,
        uniforms: { uColor: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uAssemble: { value: 0 }, uRot: { value: 0 }, uRingVis: { value: 1 } },
      });
      new Mesh(gl, { geometry: new Geometry(gl, { position: { size: 3, data: ringData } }), program: ringProgram, mode: gl.LINES, frustumCulled: false }).setParent(scene);
      programs.unshift(ringProgram);
    }
    field.setParent(scene);
    return {
      programs,
      clusters: [],
      update(time, smooth, assemble) {
        // The opening assembles by itself in the first moments; scrolling can only bring it forward, never undo it.
        const intro = clamp((time - 0.15) / 2.6), arrive = Math.max(assemble, intro * intro * (3 - 2 * intro));
        const m = options.morphAt(smooth), rot = 0.55 * Math.sin(m * 1.25);
        fieldProgram.uniforms.uAssemble.value = arrive;
        fieldProgram.uniforms.uMorph.value = m;
        fieldProgram.uniforms.uRot.value = rot;
        // Point size follows the framing, so dense shapes never white out.
        fieldProgram.uniforms.uScale.value = 160 + 40 * clamp(m / 5);
        if (ringProgram) {
          ringProgram.uniforms.uAssemble.value = arrive;
          ringProgram.uniforms.uRot.value = rot;
          // Rings belong to the opening and the closing pull-back.
          ringProgram.uniforms.uRingVis.value = clamp(1 - m * 1.6) + clamp((m - 4.2) * 1.25);
        }
      },
    };
  }
  return { cameraAt: options.cameraAt, pillarAt: options.stageAt, view: options.view, budget: options.budget, declaredCounts: [], assembleEnd: 0.09, build };
}
