import { Camera, Geometry, Mesh, Program, Renderer, Transform } from "ogl";
import { cameraAt, clusterCenters, clusterInstanceCounts, pillarAt, sceneBudget, sceneView, type Vec3 } from "@/lib/it-support";
import { clamp01 } from "@/lib/widget-kit";
import { buildClusters } from "./clusters";
import { lineFragment, lineVertex, pointFragment, pointVertex } from "./shaders";
import type { Rgb, SceneColors } from "./colors";

export type ControlRoom = {
  setProgress(p: number): void;
  setColors(colors: SceneColors): void;
  dispose(): void;
  readonly frames: number;
};

/** Test hook, present only with `?itdebug` in the URL. */
type ItDebug = { frames(): number; canvases(): number; created(): number; disposed(): number; drawCalls(): number; drawCallsMeasured(): number; glErrors(): number; instanceCounts(): number[]; declaredCountsMatch(): boolean };
declare global { interface Window { __itDebug?: ItDebug } }
let created = 0, disposed = 0, totalFrames = 0, lastDrawCalls = 0, measuredDrawCalls = 0, glErrors = 0;
let builtCounts: number[] = [];
let debugCache: boolean | null = null;
const debugOn = () => (debugCache ??= typeof window !== "undefined" && new URLSearchParams(location.search).has("itdebug"));
function installDebug() {
  window.__itDebug = {
    frames: () => totalFrames,
    canvases: () => document.querySelectorAll("[data-control-room] canvas").length,
    created: () => created,
    disposed: () => disposed,
    drawCalls: () => lastDrawCalls,
    drawCallsMeasured: () => measuredDrawCalls,
    glErrors: () => glErrors,
    instanceCounts: () => builtCounts,
    declaredCountsMatch: () => builtCounts.length === clusterInstanceCounts.length && builtCounts.every((n, i) => n === clusterInstanceCounts[i]),
  };
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Catmull-Rom through the cluster centres, extended one segment at each end. */
function backbonePoints(samples: number): Vec3[] {
  const c = clusterCenters;
  const pts: Vec3[] = [[c[0][0] - 4, c[0][1], c[0][2] + 10], ...c, [c[4][0] + 4, c[4][1], c[4][2] - 10]];
  const out: Vec3[] = [];
  const segs = pts.length - 3;
  for (let s = 0; s < samples; s++) {
    const u = (s / (samples - 1)) * segs, i = Math.min(Math.floor(u), segs - 1), t = u - i;
    const [p0, p1, p2, p3] = [pts[i], pts[i + 1], pts[i + 2], pts[i + 3]];
    out.push([0, 1, 2].map(k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t ** 3)) as unknown as Vec3);
  }
  return out;
}

const FIELD_POINTS = 900;
const BACKBONE_SAMPLES = 240;

/** Builds the Control Room scene into `host`. Returns null when WebGL is unavailable. */
export function createControlRoom(host: HTMLElement, initial: SceneColors, progress: { current: number } = { current: 0 }): ControlRoom | null {
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: Math.min(window.devicePixelRatio, sceneBudget.maxDpr), antialias: false, depth: false }); } catch { return null; }
  const gl = renderer.gl;
  if (!gl) return null;
  created++;
  if (debugOn()) installDebug();
  host.appendChild(gl.canvas);
  gl.canvas.setAttribute("aria-hidden", "true");
  gl.clearColor(0, 0, 0, 0);
  // Debug only: count the draw calls the renderer really issues each frame.
  let drawCount = 0;
  if (debugOn()) for (const name of ["drawElements", "drawArrays"] as const) { const original = gl[name].bind(gl) as (...args: unknown[]) => void; (gl as unknown as Record<string, unknown>)[name] = (...args: unknown[]) => { drawCount++; original(...args); }; }

  const camera = new Camera(gl, { fov: sceneView.fovDeg, near: sceneView.near, far: sceneView.far, aspect: 1 });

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
  const clusters = buildClusters(gl, clusterCenters);
  builtCounts = clusters.map(c => c.instances);
  const scene = new Transform();
  for (const mesh of [backbone, fieldMesh, hubs]) mesh.setParent(scene);
  for (const cluster of clusters) cluster.root.setParent(scene);
  const programs = [backbone.program, fieldMesh.program, hubs.program, ...clusters.flatMap(c => c.programs)];
  const activity = clusters.map(() => 0.3);

  const setColors = (next: SceneColors) => {
    const base: Rgb = next.additive
      ? [0, 1, 2].map(k => next.accent[k] * 0.75 + 0.25) as unknown as Rgb
      : [0, 1, 2].map(k => next.ink[k] * 0.6 + next.accent[k] * 0.4) as unknown as Rgb;
    const accent: Rgb = next.additive ? [0, 1, 2].map(k => next.accent[k] * 0.8 + 0.2) as unknown as Rgb : [0, 1, 2].map(k => next.accent[k] * 0.55 + next.ink[k] * 0.3) as unknown as Rgb;
    for (const program of programs) {
      if (program.uniforms.uColor) program.uniforms.uColor.value = base;
      if (program.uniforms.uAccent) program.uniforms.uAccent.value = accent;
      program.uniforms.uAlpha.value = next.additive ? 1 : 0.9;
      // Premultiplied output: add glow on dark paper, ordinary over-blending on light paper.
      program.setBlendFunc(gl.ONE, next.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    }
  };
  setColors(initial);

  let smooth = clamp01(progress.current);
  const started = performance.now();
  let frames = 0, raf = 0, visible = true, last = 0;
  const pointer = { x: 0, y: 0, ox: 0, oy: 0 };
  const fine = matchMedia("(pointer:fine)").matches;
  const onPointer = (e: PointerEvent) => { pointer.x = (e.clientX / innerWidth - 0.5) * 2; pointer.y = (e.clientY / innerHeight - 0.5) * 2; };
  if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

  const resize = () => {
    const w = Math.max(host.clientWidth, 1), h = Math.max(host.clientHeight, 1);
    renderer.setSize(w, h);
    camera.perspective({ aspect: w / h });
    camera.projectionMatrix[8] = sceneView.shiftX; // frames the active cluster right of centre, leaving the left for the overlay text
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const render = (time: number) => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((time - (last || time)) / 1000, 0.1);
    last = time;
    smooth += (clamp01(progress.current) - smooth) * (1 - Math.exp(-dt * 6));
    const pose = cameraAt(smooth);
    pointer.ox += (pointer.x * 0.7 - pointer.ox) * 0.05;
    pointer.oy += (pointer.y * 0.4 - pointer.oy) * 0.05;
    camera.position.set(pose.position[0] + pointer.ox, pose.position[1] - pointer.oy, pose.position[2]);
    camera.lookAt([...pose.target]);
    const seconds = (performance.now() - started) / 1000;
    const assemble = clamp01(smooth / 0.08);
    for (const program of [backbone.program, fieldMesh.program, hubs.program]) { program.uniforms.uTime.value = seconds; program.uniforms.uAssemble.value = assemble; }
    const current = pillarAt(smooth);
    clusters.forEach((cluster, i) => {
      const target = current === i ? 1 : smooth > 0.9 ? 0.85 : 0.3;
      activity[i] += (target - activity[i]) * (1 - Math.exp(-dt * 5));
      cluster.update(seconds, activity[i]);
    });
    renderer.render({ scene, camera, sort: false });
    frames++; totalFrames++; lastDrawCalls = programs.length; measuredDrawCalls = drawCount; drawCount = 0;
    if (debugOn() && frames % 20 === 0 && gl.getError() !== gl.NO_ERROR) glErrors++;
    raf = requestAnimationFrame(render);
  };
  const kick = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(render); } };
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; kick(); });
  io.observe(host);
  document.addEventListener("visibilitychange", kick);
  kick();

  return {
    setProgress(p) { progress.current = p; },
    setColors,
    get frames() { return frames; },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", kick);
      window.removeEventListener("pointermove", onPointer);
      for (const cluster of clusters) cluster.dispose();
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      disposed++;
    },
  };
}
