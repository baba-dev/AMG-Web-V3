import { Geometry, Mesh, Program, Transform, type OGLRenderingContext } from "ogl";
import type { Vec3 } from "@/lib/it-support";
import { clusterFragment, clusterVertex, edgeFragment, edgeVertex } from "./shaders";

export type Cluster = {
  root: Transform;
  programs: Program[];
  /** Quads in this motif; checked against `clusterInstanceCounts`. */
  instances: number;
  update(time: number, active: number): void;
  dispose(): void;
};

type Quad = { c: Vec3; size: readonly [number, number]; phase: number; kind: number; shape: number; extra?: number };
const SHAPE = { slab: 0, envelope: 1, module: 2, panel: 3, ring: 4, disc: 5 } as const;
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function quadGeometry(gl: OGLRenderingContext, quads: readonly Quad[]) {
  const n = quads.length;
  const position = new Float32Array(n * 12), corner = new Float32Array(n * 8), size = new Float32Array(n * 8), misc = new Float32Array(n * 16);
  const index = new Uint16Array(n * 6);
  quads.forEach((q, i) => {
    for (let v = 0; v < 4; v++) {
      position.set(q.c, (i * 4 + v) * 3);
      corner.set(CORNERS[v], (i * 4 + v) * 2);
      size.set(q.size, (i * 4 + v) * 2);
      misc.set([q.phase, q.kind, q.shape, q.extra ?? 0], (i * 4 + v) * 4);
    }
    index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  });
  return new Geometry(gl, {
    position: { size: 3, data: position }, aCorner: { size: 2, data: corner }, aSize: { size: 2, data: size },
    aMisc: { size: 4, data: misc }, index: { data: index },
  });
}

/** Quad lists for the five motifs (local coordinates, centred on the cluster). */
function motifs(): readonly (readonly Quad[])[] {
  const rand = rng(11);
  const cloud: Quad[] = [];
  for (const x of [-1.8, 0, 1.8]) for (let r = 0; r < 8; r++) {
    const y = -2.1 + r * 0.6, phase = rand();
    cloud.push({ c: [x, y, 0], size: [1.5, 0.46], phase, kind: 0, shape: SHAPE.slab });
    cloud.push({ c: [x - 0.55, y, 0.05], size: [0.12, 0.12], phase, kind: 1, shape: SHAPE.disc });
  }
  for (let i = 0; i < 60; i++) cloud.push({ c: [(rand() - 0.5) * 5, -2.4, (rand() - 0.5) * 1.2], size: [0.2, 0.2], phase: rand(), kind: 2, shape: SHAPE.module });

  const email: Quad[] = [];
  for (let i = 0; i < 100; i++) {
    const a = rand() * Math.PI * 2, r = 5 + rand() * 3;
    email.push({ c: [Math.cos(a) * r, Math.sin(a) * r * 0.7, (rand() - 0.5) * 3], size: [0.95, 0.62], phase: rand(), kind: 0, shape: SHAPE.envelope, extra: rand() < 0.5 ? -1 : 1 });
  }
  for (const s of [1.6, 2.3, 3]) email.push({ c: [0, 0, 0], size: [s, s], phase: 0, kind: 1, shape: SHAPE.ring });

  const apps: Quad[] = [];
  for (const z of [-1.1, 0, 1.1]) for (let cx = 0; cx < 8; cx++) for (let cy = 0; cy < 5; cy++) {
    apps.push({ c: [-4.2 + cx * 1.2, -2.2 + cy * 1.1, z], size: [0.7, 0.7], phase: rand(), kind: 0, shape: SHAPE.module });
  }

  const review: Quad[] = [];
  for (let i = 0; i < 64; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 6.2;
    review.push({ c: [Math.cos(a) * r, Math.sin(a) * r, (rand() - 0.5) * 1.4], size: [0.26, 0.26], phase: rand(), kind: 0, shape: SHAPE.disc });
  }
  review.push({ c: [0, 0, 0], size: [1, 1], phase: 0, kind: 1, shape: SHAPE.ring });

  const monitor: Quad[] = [];
  for (let cx = 0; cx < 5; cx++) for (let cy = 0; cy < 3; cy++) {
    if (cx === 2 && cy === 1) continue;
    const x = -3.8 + cx * 1.9, y = -1.9 + cy * 1.9, phase = rand();
    monitor.push({ c: [x, y, 0], size: [1.6, 1.2], phase, kind: 0, shape: SHAPE.panel });
    monitor.push({ c: [x, y, -1.2], size: [1.6, 1.2], phase, kind: 0, shape: SHAPE.panel });
    monitor.push({ c: [x + 0.55, y + 0.4, 0.05], size: [0.16, 0.16], phase, kind: 1, shape: SHAPE.disc });
  }
  monitor.push({ c: [0, 0, 0.2], size: [3.4, 2.3], phase: 0, kind: 2, shape: SHAPE.panel });
  return [cloud, email, apps, review, monitor];
}

/** Segments joining nearby review nodes (second draw call of that motif). */
function reviewEdges(nodes: readonly Quad[]): Float32Array {
  const pts = nodes.filter(q => q.kind === 0).map(q => q.c);
  const out: number[] = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length && out.length < 70 * 6; j++) {
    if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 1.9) out.push(...pts[i], ...pts[j]);
  }
  return new Float32Array(out);
}

/** One batched mesh per motif (plus the review edges): at most two draw calls each. */
export function buildClusters(gl: OGLRenderingContext, centers: readonly Vec3[]): readonly Cluster[] {
  return motifs().map((quads, i) => {
    const root = new Transform();
    root.position.set(centers[i][0], centers[i][1], centers[i][2]);
    const program = new Program(gl, {
      vertex: clusterVertex, fragment: clusterFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uTime: { value: 0 }, uActive: { value: 0.3 }, uAlpha: { value: 1 }, uMotif: { value: i } },
    });
    const mesh = new Mesh(gl, { geometry: quadGeometry(gl, quads), program, frustumCulled: false });
    mesh.setParent(root);
    const programs = [program];
    if (i === 3) {
      const edgeProgram = new Program(gl, {
        vertex: edgeVertex, fragment: edgeFragment, transparent: true, depthTest: false, depthWrite: false,
        uniforms: { uAccent: { value: [1, 1, 1] }, uTime: { value: 0 }, uActive: { value: 0.3 }, uAlpha: { value: 1 } },
      });
      const edges = new Mesh(gl, { geometry: new Geometry(gl, { position: { size: 3, data: reviewEdges(quads) } }), program: edgeProgram, mode: gl.LINES, frustumCulled: false });
      edges.setParent(root);
      programs.push(edgeProgram);
    }
    return {
      root, programs, instances: quads.length,
      update(time: number, active: number) {
        for (const p of programs) { p.uniforms.uTime.value = time; p.uniforms.uActive.value = active; }
        root.rotation.y = Math.sin(time * 0.25 + i) * 0.16;
      },
      dispose() { root.setParent(null); },
    };
  });
}
