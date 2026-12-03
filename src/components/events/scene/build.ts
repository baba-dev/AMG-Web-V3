import { Geometry, Mesh, Program, type OGLRenderingContext, type Transform } from "ogl";
import { beatHz, eventClusterCenters, eventClusterInstanceCounts, eventsBudget, eventsCameraAt, eventsPillarAt, eventsView } from "@/lib/events";
import type { Vec3 } from "@/lib/pillar-stage";
import type { StageConfig, StageScene } from "@/components/pillar-stage/webgl-stage";
import { catmullRomPoints, quadGeometry, rng } from "@/components/pillar-stage/scene-kit";
import { lineFragment, lineVertex, pointFragment } from "@/components/pillar-stage/stage-shaders";
import { buildEventClusters } from "./clusters";
import { beamFragment, beamVertex, crowdVertex } from "./shaders";

const CROWD_POINTS = 1100;
const RIBBON_SAMPLES = 240;

/** The run-of-show ribbon: a Catmull-Rom path through every zone, extended one segment at each end. */
function ribbonPoints(): Vec3[] {
  const c = eventClusterCenters;
  return catmullRomPoints([[c[0][0] + 4, c[0][1], c[0][2] + 10], ...c, [c[4][0] - 4, c[4][1], c[4][2] - 10]], RIBBON_SAMPLES);
}

/** Events' scene: the ribbon, a crowd that assembles along it and ripples with the beat, a hub per zone and the hero spotlight. */
function build(gl: OGLRenderingContext, scene: Transform): StageScene {
  const ribbon = ribbonPoints();
  const ribbonMesh = new Mesh(gl, {
    geometry: new Geometry(gl, {
      position: { size: 3, data: new Float32Array(ribbon.flat()) },
      aT: { size: 1, data: new Float32Array(ribbon.map((_, i) => i / (ribbon.length - 1))) },
    }),
    program: new Program(gl, { vertex: lineVertex, fragment: lineFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uTime: { value: 0 }, uAlpha: { value: 1 }, uAssemble: { value: 0 } } }),
    mode: gl.LINE_STRIP, frustumCulled: false,
  });

  const rand = rng(23);
  const position = new Float32Array(CROWD_POINTS * 3), scatter = new Float32Array(CROWD_POINTS * 3), seed = new Float32Array(CROWD_POINTS);
  for (let i = 0; i < CROWD_POINTS; i++) {
    const base = ribbon[Math.floor(rand() * ribbon.length)];
    position[i * 3] = base[0] + (rand() - 0.5) * 6;       // tiers either side of the ribbon
    position[i * 3 + 1] = base[1] - 1.2 + rand() * 0.9;   // a low, crowd-height band
    position[i * 3 + 2] = base[2] + (rand() - 0.5) * 3;
    for (let k = 0; k < 3; k++) scatter[i * 3 + k] = (rand() - 0.5) * (k === 2 ? 90 : 60) + (k === 2 ? -28 : 0);
    seed[i] = rand();
  }
  const points = (pos: Float32Array, scat: Float32Array, seeds: Float32Array, scale: number) => new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: pos }, aScatter: { size: 3, data: scat }, aSeed: { size: 1, data: seeds } }),
    program: new Program(gl, { vertex: crowdVertex, fragment: pointFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uTime: { value: 0 }, uAlpha: { value: 1 }, uAssemble: { value: 0 }, uScale: { value: scale }, uBeatHz: { value: beatHz } } }),
    mode: gl.POINTS, frustumCulled: false,
  });
  const crowd = points(position, scatter, seed, 150);
  const hubPositions = new Float32Array(eventClusterCenters.flat());
  const hubs = points(hubPositions, hubPositions, new Float32Array(eventClusterCenters.map(() => 1)), 650);

  // Hero spotlight above the first zone.
  const first = eventClusterCenters[0];
  const beam = new Mesh(gl, {
    geometry: quadGeometry(gl, [{ c: [first[0], 4.6, first[2]], size: [3.4, 9.2], phase: 0, kind: 0, shape: 0 }]),
    program: new Program(gl, { vertex: beamVertex, fragment: beamFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uAssemble: { value: 0 } } }),
    frustumCulled: false,
  });

  for (const mesh of [ribbonMesh, crowd, hubs, beam]) mesh.setParent(scene);
  return { programs: [ribbonMesh.program, crowd.program, hubs.program, beam.program], clusters: buildEventClusters(gl, eventClusterCenters) };
}

export const eventsStageConfig: StageConfig = {
  cameraAt: eventsCameraAt, pillarAt: eventsPillarAt, view: eventsView, budget: eventsBudget, declaredCounts: eventClusterInstanceCounts, assembleEnd: 0.08, build,
};
