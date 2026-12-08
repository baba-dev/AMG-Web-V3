import { Geometry, Mesh, Program, type OGLRenderingContext, type Transform } from "ogl";
import { nodeLayout, testimonialsBudget, testimonialsCameraAt, testimonialsRates, testimonialsView } from "@/lib/testimonials";
import type { Vec3 } from "@/lib/pillar-stage";
import type { StageConfig, StageScene } from "@/components/pillar-stage/webgl-stage";
import { rng } from "@/components/pillar-stage/scene-kit";
import { lineVertex } from "@/components/pillar-stage/stage-shaders";
import { constellationFragment, constellationVertex, linkFragment } from "./shaders";

const POINTS = 1400;
const PER_NODE = 40;
const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Links inside a cluster: each node joins the next in its sector (a chain), and the last closes back to the first when the cluster has three or more. */
export function clusterPairs(): [number, number][] {
  const pairs: [number, number][] = [];
  for (const sector of new Set(nodeLayout.map(n => n.sector))) {
    const idx = nodeLayout.map((n, i) => (n.sector === sector ? i : -1)).filter(i => i >= 0);
    for (let k = 0; k < idx.length - 1; k++) pairs.push([idx[k], idx[k + 1]]);
    if (idx.length >= 3) pairs.push([idx[idx.length - 1], idx[0]]);
  }
  return pairs;
}
/** Faint bridges between neighbouring clusters, drawn last. */
export function bridgePairs(): [number, number][] {
  const first = (s: string) => nodeLayout.findIndex(n => n.sector === s);
  return [[first("web"), first("marketing")], [first("web"), first("tech")], [first("marketing"), first("events")], [first("tech"), first("events")]];
}

function segments(pairs: [number, number][]): { position: Float32Array; t: Float32Array } {
  const pts: Vec3[] = [];
  for (const [a, b] of pairs) pts.push(nodeLayout[a].position, nodeLayout[b].position);
  return { position: new Float32Array(pts.flat()), t: new Float32Array(pts.map((_, i) => Math.floor(i / 2) / Math.max(pairs.length, 1))) };
}

/** The Testimonials hero: dust gathers into twelve glowing nodes, one per statement, then links draw within and between the sector clusters as the reader scrolls. */
function build(gl: OGLRenderingContext, scene: Transform): StageScene {
  const rand = rng(97);
  const target = new Float32Array(POINTS * 3), scatter = new Float32Array(POINTS * 3), seed = new Float32Array(POINTS * 2);
  const nodePoints = nodeLayout.length * PER_NODE;
  for (let i = 0; i < POINTS; i++) {
    let t: Vec3, node = 0;
    if (i < nodePoints) {
      const n = nodeLayout[Math.floor(i / PER_NODE)].position, a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 0.15;
      t = [n[0] + Math.cos(a) * r, n[1] + Math.sin(a) * r, n[2] + (rand() - 0.5) * 0.1];
      node = 1;
    } else {
      const a = rand() * Math.PI * 2, r = 0.6 + rand() * 3.4;
      t = [Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, (rand() - 0.5) * 1.2];
    }
    target.set(t, i * 3);
    scatter.set([(rand() - 0.5) * 30, (rand() - 0.5) * 20, (rand() - 0.5) * 10 - 2], i * 3);
    seed.set([rand(), node], i * 2);
  }
  const rates = { uDriftHz: { value: testimonialsRates.driftHz }, uShimmerHz: { value: testimonialsRates.shimmerHz } };
  const points = new Mesh(gl, {
    geometry: new Geometry(gl, { position: { size: 3, data: target }, aScatter: { size: 3, data: scatter }, aSeed: { size: 2, data: seed } }),
    program: new Program(gl, { vertex: constellationVertex, fragment: constellationFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uTime: { value: 0 }, uIntro: { value: 0 }, uScale: { value: 170 }, ...rates } }),
    mode: gl.POINTS, frustumCulled: false,
  });
  const links = (pairs: [number, number][]) => {
    const segs = segments(pairs);
    return new Mesh(gl, {
      geometry: new Geometry(gl, { position: { size: 3, data: segs.position }, aT: { size: 1, data: segs.t } }),
      program: new Program(gl, { vertex: lineVertex, fragment: linkFragment, transparent: true, depthTest: false, depthWrite: false,
        uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uAlpha: { value: 1 }, uAssemble: { value: 0 }, uPulse: { value: 1 } } }),
      mode: gl.LINES, frustumCulled: false,
    });
  };
  const inner = links(clusterPairs()), bridges = links(bridgePairs());
  for (const mesh of [bridges, inner, points]) mesh.setParent(scene);
  return {
    programs: [points.program, inner.program, bridges.program],
    clusters: [],
    update(seconds, smooth) {
      points.program.uniforms.uIntro.value = easeOut(Math.min(seconds / 2.8, 1));
      const pulse = 0.85 + 0.15 * Math.sin(2 * Math.PI * testimonialsRates.linkHz * seconds);
      inner.program.uniforms.uAssemble.value = smoothstep(0.02, 0.6, Math.max(smooth, Math.min(seconds / 4, 0.25)));
      bridges.program.uniforms.uAssemble.value = smoothstep(0.55, 1, smooth);
      inner.program.uniforms.uPulse.value = pulse;
      bridges.program.uniforms.uPulse.value = pulse * 0.8;
    },
  };
}

export const testimonialsStageConfig: StageConfig = {
  cameraAt: testimonialsCameraAt, pillarAt: () => -1, view: testimonialsView, budget: testimonialsBudget, declaredCounts: [], assembleEnd: 1, build,
};
