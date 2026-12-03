import { Geometry, Mesh, Program, Transform, type OGLRenderingContext } from "ogl";
import { eventRates } from "@/lib/events";
import type { Vec3 } from "@/lib/pillar-stage";
import { quadGeometry, rng, type Quad } from "@/components/pillar-stage/scene-kit";
import type { StageCluster } from "@/components/pillar-stage/webgl-stage";
import { scaffoldFragment, scaffoldVertex, zoneFragment, zoneVertex } from "./shaders";

/** Quad shape ids understood by `zoneFragment`. */
const SHAPE = { slab: 0, tile: 1, module: 2, panel: 3, ring: 4, disc: 5, screen: 6, beam: 7, bracket: 8, aperture: 9 } as const;

type Segment = readonly [number, number, number, number, number, number];

/** Quad lists for the five zones (local coordinates, centred on the zone). Exported so the counts can be checked. */
export function eventMotifs(): readonly (readonly Quad[])[] {
  const rand = rng(31);
  const q = (c: Vec3, size: readonly [number, number], phase: number, kind: number, shape: number): Quad => ({ c, size, phase, kind, shape });

  // 0 · planning: markers and label bars that drop onto the blueprint sheet.
  const plan: Quad[] = [];
  for (let i = 0; i < 12; i++) { const a = (Math.PI * (0.17 + (0.66 * i) / 11)); plan.push(q([Math.cos(a) * 3.2, Math.sin(a) * 3.2 - 0.5, 0.1], [0.22, 0.22], i / 12, 0, SHAPE.disc)); }
  for (const [x, y] of [[-6, -3.5], [6, -3.5], [-6, 3.5], [6, 3.5]]) plan.push(q([x, y, 0.1], [0.26, 0.26], 0, 0, SHAPE.disc));
  for (let i = 0; i < 10; i++) plan.push(q([-5 + (i % 5) * 2.5, i < 5 ? 2.5 : -2.6, 0.05], [0.9, 0.16], i / 10, 1, SHAPE.slab));

  // 1 · corridor: nested arches, swaying banners and light tiles.
  const corridor: Quad[] = [];
  for (let i = 0; i < 9; i++) corridor.push(q([0, 0.2, -i * 1.4], [1.8 + i * 0.45, 1.8 + i * 0.45], i / 9, 0, SHAPE.ring));
  for (let i = 0; i < 14; i++) corridor.push(q([(i % 2 ? 1 : -1) * (2.6 + i * 0.1), -0.2, -i * 0.9], [0.5, 2.2], rand(), 1, SHAPE.slab));
  for (let d = 0; d < 5; d++) for (const side of [-1, 1]) for (let r = 0; r < 5; r++) corridor.push(q([side * 3.6, -1.6 + r * 0.8, -d * 1.8], [0.34, 0.34], rand(), 2, SHAPE.module));

  // 2 · arena: stage, ringed screens, tiered crowd and converging beams.
  const arena: Quad[] = [q([0, -1.2, 0], [3.2, 0.9], 0, 0, SHAPE.disc)];
  for (let i = 0; i < 10; i++) { const a = ((i / 9) - 0.5) * 2.4; arena.push(q([Math.sin(a) * 5.2, 0.8 + Math.cos(a) * 0.3, -Math.cos(a) * 2], [1.5, 1], i / 10, 1, SHAPE.screen)); }
  for (let tier = 0; tier < 3; tier++) for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; arena.push(q([Math.cos(a) * (3.4 + tier * 0.6), -1.5 - tier * 0.25, Math.sin(a) * (3.4 + tier * 0.6) * 0.5], [0.24, 0.24], rand(), 2, SHAPE.disc)); }
  for (let i = 0; i < 6; i++) arena.push(q([-3.5 + i * 1.4, 3.2, -0.5], [1.3, 6.4], rand(), 3, SHAPE.beam));

  // 3 · truss: fixtures, sweeping beams and a chasing cue row (the rig itself is line scaffolding).
  const truss: Quad[] = [];
  for (let i = 0; i < 8; i++) truss.push(q([-5.6 + i * 1.6, 2.2, 0], [0.28, 0.28], i / 8, 0, SHAPE.disc));
  for (let i = 0; i < 8; i++) truss.push(q([-5.6 + i * 1.6, -0.4, 0], [1.1, 5.2], i / 8, 1, SHAPE.beam));
  for (let i = 0; i < 16; i++) truss.push(q([-4.5 + i * 0.6, -2.6, 0], [0.32, 0.32], i / 16, 2, SHAPE.module));

  // 4 · viewfinders: bracket frames, aperture rings, a sliding film strip and record dots.
  const finders: Quad[] = [];
  for (let i = 0; i < 5; i++) finders.push(q([(i - 2) * 1.9, ((i % 2) - 0.5) * 1.2, -i * 0.4], [3.2, 2.2], i / 5, 0, SHAPE.bracket));
  for (const [x, y] of [[-3.2, 1.6], [0, -1.4], [3.4, 1.2]]) finders.push(q([x, y, 0.2], [1.8, 1.8], x / 7, 1, SHAPE.aperture));
  for (let i = 0; i < 14; i++) finders.push(q([0, -2.7, 0], [0.9, 0.7], i / 14, 2, SHAPE.panel));
  for (const [x, y] of [[-2.4, 1.6], [3.3, 0.6]]) finders.push(q([x, y, 0.3], [0.22, 0.22], 0, 3, SHAPE.disc));
  return [plan, corridor, arena, truss, finders];
}

/** Line scaffolds: the blueprint sheet (draws itself on) and the truss rig. Each segment is [x1,y1,z1,x2,y2,z2]. */
function blueprintSegments(): Segment[] {
  const s: Segment[] = [];
  const rect = (x0: number, y0: number, x1: number, y1: number) => { s.push([x0, y0, 0, x1, y0, 0], [x1, y0, 0, x1, y1, 0], [x1, y1, 0, x0, y1, 0], [x0, y1, 0, x0, y0, 0]); };
  rect(-6, -3.5, 6, 3.5);
  for (let x = -4.5; x <= 4.5; x += 1.5) s.push([x, -3.5, 0, x, 3.5, 0]);
  for (let y = -2; y <= 2; y += 1) s.push([-6, y, 0, 6, y, 0]);
  rect(-2.2, -1.9, 2.2, -0.5);
  for (const r of [3.2, 3.9, 4.6]) for (let i = 0; i < 24; i++) {
    const a0 = Math.PI * (0.15 + (0.7 * i) / 24), a1 = Math.PI * (0.15 + (0.7 * (i + 1)) / 24);
    s.push([Math.cos(a0) * r, Math.sin(a0) * r - 0.5, 0, Math.cos(a1) * r, Math.sin(a1) * r - 0.5, 0]);
  }
  for (const [x, y] of [[-5.4, 1.6], [3.4, 1.6], [-5.4, -3], [3.4, -3]]) rect(x, y, x + 2, y + 1.2);
  for (let i = 0; i < 8; i++) s.push([-6 + i * 1.7, -3.9, 0, -6 + i * 1.7, -3.6, 0]);
  return s;
}
function trussSegments(): Segment[] {
  const s: Segment[] = [[-6, 2.4, 0, 6, 2.4, 0], [-6, 2, 0, 6, 2, 0]];
  for (let i = 0; i <= 15; i++) { const x = -6 + i * 0.8; s.push([x, 2, 0, x, 2.4, 0]); if (i < 15) s.push([x, 2, 0, x + 0.8, 2.4, 0]); }
  s.push([-6, 2, 0, -6, -2.8, 0], [6, 2, 0, 6, -2.8, 0]);
  return s;
}
function segmentGeometry(gl: OGLRenderingContext, segments: readonly Segment[]): Geometry {
  const position = new Float32Array(segments.length * 6), draw = new Float32Array(segments.length * 2);
  segments.forEach((seg, i) => { position.set(seg, i * 6); draw[i * 2] = i / segments.length; draw[i * 2 + 1] = (i + 1) / segments.length; });
  return new Geometry(gl, { position: { size: 3, data: position }, aDraw: { size: 1, data: draw } });
}

const zoneUniforms = (motif: number) => ({
  uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uTime: { value: 0 }, uActive: { value: 0.3 }, uAlpha: { value: 1 }, uMotif: { value: motif },
  uBeatHz: { value: eventRates.beatHz }, uSweepHz: { value: eventRates.sweepHz }, uCueHz: { value: eventRates.cueHz }, uScanHz: { value: eventRates.scanlineHz }, uBlinkHz: { value: eventRates.blinkHz },
  uApertureHz: { value: eventRates.apertureHz }, uWaveHz: { value: eventRates.waveHz }, uTileHz: { value: eventRates.tileHz },
});

/** One batched quad mesh per zone, plus a line scaffold for planning (the blueprint) and production (the truss): 7 draw calls in all. */
export function buildEventClusters(gl: OGLRenderingContext, centers: readonly Vec3[]): readonly StageCluster[] {
  return eventMotifs().map((quads, i) => {
    const root = new Transform();
    root.position.set(centers[i][0], centers[i][1], centers[i][2]);
    const zone = new Program(gl, { vertex: zoneVertex, fragment: zoneFragment, transparent: true, depthTest: false, depthWrite: false, uniforms: zoneUniforms(i) });
    new Mesh(gl, { geometry: quadGeometry(gl, quads), program: zone, frustumCulled: false }).setParent(root);
    const programs = [zone];
    if (i === 0 || i === 3) {
      const scaffold = new Program(gl, {
        vertex: scaffoldVertex, fragment: scaffoldFragment, transparent: true, depthTest: false, depthWrite: false,
        uniforms: { uColor: { value: [1, 1, 1] }, uAccent: { value: [1, 1, 1] }, uActive: { value: 0.3 }, uAlpha: { value: 1 }, uMode: { value: i === 0 ? 0 : 1 } },
      });
      new Mesh(gl, { geometry: segmentGeometry(gl, i === 0 ? blueprintSegments() : trussSegments()), program: scaffold, mode: gl.LINES, frustumCulled: false }).setParent(root);
      programs.push(scaffold);
    }
    return {
      root, programs, instances: quads.length,
      update(time: number, active: number) {
        for (const p of programs) { if (p.uniforms.uTime) p.uniforms.uTime.value = time; p.uniforms.uActive.value = active; }
        root.rotation.y = Math.sin(time * 0.2 + i) * 0.12;
      },
      dispose() { root.setParent(null); },
    };
  });
}
