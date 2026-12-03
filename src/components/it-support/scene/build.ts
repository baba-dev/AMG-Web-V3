import { Geometry, Mesh, Program, Transform, type OGLRenderingContext } from "ogl";
import { cameraAt, clusterCenters, clusterInstanceCounts, pillarAt, sceneBudget, sceneView, type Vec3 } from "@/lib/it-support";
import type { StageConfig, StageScene } from "@/components/pillar-stage/webgl-stage";
import { catmullRomPoints, rng } from "@/components/pillar-stage/scene-kit";
import { buildClusters } from "./clusters";
import { lineFragment, lineVertex, pointFragment } from "@/components/pillar-stage/stage-shaders";
import { pointVertex } from "./shaders";

/** Catmull-Rom through the cluster centres, extended one segment at each end. */
function backbonePoints(samples: number): Vec3[] {
  const c = clusterCenters;
  return catmullRomPoints([[c[0][0] - 4, c[0][1], c[0][2] + 10], ...c, [c[4][0] + 4, c[4][1], c[4][2] - 10]], samples);
}

const FIELD_POINTS = 900;
const BACKBONE_SAMPLES = 240;

/** IT Support's scene: a backbone through five clusters, a hero particle field that assembles onto it, and a hub at every cluster. */
function build(gl: OGLRenderingContext, scene: Transform): StageScene {
  // Backbone: a hairline through every cluster with pulses travelling along it.
  const line = backbonePoints(BACKBONE_SAMPLES);
  const lineGeometry = new Geometry(gl, {
    position: { size: 3, data: new Float32Array(line.flat()) },
    aT: { size: 1, data: new Float32Array(line.map((_, i) => i / (line.length - 1))) },
  });
  const lineProgram = new Program(gl, { vertex: lineVertex, fragment: lineFragment, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uColor: { value: [1, 1, 1] }, uTime: { value: 0 }, uAlpha: { value: 1 }, uAssemble: { value: 0 } } });
  const backbone = new Mesh(gl, { geometry: lineGeometry, program: lineProgram, mode: gl.LINE_STRIP, frustumCulled: false });

  // Hero field: points that scatter at the start and assemble onto the backbone, plus a bright hub at every cluster.
  const rand = rng(7);
  const field = { position: new Float32Array(FIELD_POINTS * 3), scatter: new Float32Array(FIELD_POINTS * 3), seed: new Float32Array(FIELD_POINTS) };
  for (let i = 0; i < FIELD_POINTS; i++) {
    const base = line[Math.floor(rand() * line.length)];
    for (let k = 0; k < 3; k++) {
      field.position[i * 3 + k] = base[k] + (rand() - 0.5) * 2.4;
      field.scatter[i * 3 + k] = (rand() - 0.5) * (k === 2 ? 90 : 60) + (k === 2 ? -28 : 0);
    }
    field.seed[i] = rand();
  }
  const makePoints = (position: Float32Array, scatter: Float32Array, seed: Float32Array, scale: number) => new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: position }, aScatter: { size: 3, data: scatter }, aSeed: { size: 1, data: seed } }),
    program: new Program(gl, { vertex: pointVertex, fragment: pointFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uTime: { value: 0 }, uAlpha: { value: 1 }, uAssemble: { value: 0 }, uScale: { value: scale } } }),
    mode: gl.POINTS, frustumCulled: false,
  });
  const fieldMesh = makePoints(field.position, field.scatter, field.seed, 150);
  const hubPositions = new Float32Array(clusterCenters.flat());
  const hubs = makePoints(hubPositions, hubPositions, new Float32Array(clusterCenters.map(() => 1)), 700);
  for (const mesh of [backbone, fieldMesh, hubs]) mesh.setParent(scene);

  return { programs: [backbone.program, fieldMesh.program, hubs.program], clusters: buildClusters(gl, clusterCenters) };
}

export const itSupportStageConfig: StageConfig = {
  cameraAt, pillarAt, view: sceneView, budget: sceneBudget, declaredCounts: clusterInstanceCounts, assembleEnd: 0.08, build,
};
