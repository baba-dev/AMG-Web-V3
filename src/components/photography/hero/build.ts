import { Geometry, Mesh, Program, type OGLRenderingContext, type Transform } from "ogl";
import { photographyBudget, photographyCameraAt, photographyMorphAt, photographyStageAt, photographyView } from "@/lib/photography";
import type { StageConfig, StageScene } from "@/components/pillar-stage/webgl-stage";
import { fieldFragment, fieldVertex, ringFragment, ringVertex } from "@/components/pillar-stage/morph-shaders";
import { buildShapes } from "./shapes";

const RINGS = 14, SEGMENTS = 96;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Light Study: one point field that morphs through the four stages of a shoot, inside drifting focus rings. Shaders are shared with the other point-field heroes. */
function build(gl: OGLRenderingContext, scene: Transform): StageScene {
  const { shapes, scatter, seed } = buildShapes();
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

  const ringData = new Float32Array(RINGS * SEGMENTS * 2 * 3);
  let n = 0;
  for (let k = 0; k < RINGS; k++) for (let s = 0; s < SEGMENTS; s++) for (const a of [s, s + 1]) { ringData.set([(a / SEGMENTS) * Math.PI * 2, k / RINGS, 0], n); n += 3; }
  const ringProgram = new Program(gl, {
    vertex: ringVertex, fragment: ringFragment, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uColor: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uAssemble: { value: 0 }, uRot: { value: 0 }, uRingVis: { value: 1 } },
  });
  const rings = new Mesh(gl, { geometry: new Geometry(gl, { position: { size: 3, data: ringData } }), program: ringProgram, mode: gl.LINES, frustumCulled: false });
  rings.setParent(scene);
  field.setParent(scene);

  return {
    programs: [ringProgram, fieldProgram],
    clusters: [],
    update(time, smooth, assemble) {
      // The opening develops by itself in the first moments, like a print in the tray; scrolling can only bring it forward.
      const intro = clamp((time - 0.15) / 2.6), arrive = Math.max(assemble, intro * intro * (3 - 2 * intro));
      fieldProgram.uniforms.uAssemble.value = arrive;
      ringProgram.uniforms.uAssemble.value = arrive;
      const m = photographyMorphAt(smooth);
      fieldProgram.uniforms.uMorph.value = m;
      // Flat frames read best nearly face-on, so the turn is gentler than in the sculptural heroes.
      const rot = 0.32 * Math.sin(m * 1.25);
      fieldProgram.uniforms.uRot.value = rot;
      ringProgram.uniforms.uRot.value = rot;
      ringProgram.uniforms.uRingVis.value = clamp(1 - m * 1.6) + clamp((m - 4.2) * 1.25);
      fieldProgram.uniforms.uScale.value = 160 + 40 * clamp(m / 5);
    },
  };
}

export const photographyStageConfig: StageConfig = {
  cameraAt: photographyCameraAt, pillarAt: photographyStageAt, view: photographyView, budget: photographyBudget,
  declaredCounts: [], assembleEnd: 0.09, build,
};
