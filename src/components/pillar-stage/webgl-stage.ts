import { Camera, Renderer, Transform, type OGLRenderingContext, type Program } from "ogl";
import { clamp01 } from "@/lib/widget-kit";
import type { CameraPose, SceneBudget, SceneView } from "@/lib/pillar-stage";
import type { Rgb, SceneColors } from "./scene-colors";

/** One animated motif: a root node, its programs, and how many quads it draws. */
export type StageCluster = {
  root: Transform;
  programs: Program[];
  /** Quads in this motif; the stage checks them against `StageConfig.declaredCounts`. */
  instances: number;
  update(time: number, active: number): void;
  dispose(): void;
};
/** What a page's `build` returns: its non-cluster programs, its clusters and optional per-frame and disposal hooks. */
export type StageScene = {
  programs: Program[];
  clusters: readonly StageCluster[];
  update?(time: number, smooth: number, assemble: number): void;
  dispose?(): void;
};
export type StageConfig = Readonly<{
  cameraAt: (p: number) => CameraPose;
  pillarAt: (p: number) => number;
  view: SceneView;
  budget: SceneBudget;
  declaredCounts: readonly number[];
  /** Progress at which the hero assembly finishes (drives the shared `uAssemble` uniform). */
  assembleEnd: number;
  /** Creates the page's meshes under `scene`. The stage parents each cluster's root itself. */
  build(gl: OGLRenderingContext, scene: Transform): StageScene;
}>;
export type StageHandle = {
  setProgress(p: number): void;
  setColors(colors: SceneColors): void;
  dispose(): void;
  readonly frames: number;
};

/** Test hook, present only with `?stagedebug` in the URL. */
type StageDebug = {
  frames(): number; canvases(): number; created(): number; disposed(): number; drawCalls(): number; drawCallsMeasured(): number;
  glErrors(): number; instanceCounts(): number[]; declaredCountsMatch(): boolean;
};
declare global { interface Window { __stageDebug?: StageDebug } }
let created = 0, disposed = 0, totalFrames = 0, lastDrawCalls = 0, measuredDrawCalls = 0, glErrors = 0;
let builtCounts: number[] = [];
let declaredCounts: readonly number[] = [];
let debugCache: boolean | null = null;
const debugOn = () => (debugCache ??= typeof window !== "undefined" && new URLSearchParams(location.search).has("stagedebug"));
function installDebug() {
  window.__stageDebug = {
    frames: () => totalFrames,
    canvases: () => document.querySelectorAll("[data-control-room] canvas").length,
    created: () => created,
    disposed: () => disposed,
    drawCalls: () => lastDrawCalls,
    drawCallsMeasured: () => measuredDrawCalls,
    glErrors: () => glErrors,
    instanceCounts: () => builtCounts,
    declaredCountsMatch: () => builtCounts.length === declaredCounts.length && builtCounts.every((n, i) => n === declaredCounts[i]),
  };
}

/** Premultiplied output everywhere: add glow on dark paper, ordinary over-blending on light paper. */
export function applySceneColors(gl: OGLRenderingContext, programs: readonly Program[], next: SceneColors): void {
  const base: Rgb = next.additive
    ? [0, 1, 2].map(k => next.accent[k] * 0.75 + 0.25) as unknown as Rgb
    : [0, 1, 2].map(k => next.ink[k] * 0.6 + next.accent[k] * 0.4) as unknown as Rgb;
  const accent: Rgb = next.additive
    ? [0, 1, 2].map(k => next.accent[k] * 0.8 + 0.2) as unknown as Rgb
    : [0, 1, 2].map(k => next.accent[k] * 0.55 + next.ink[k] * 0.3) as unknown as Rgb;
  for (const program of programs) {
    if (program.uniforms.uColor) program.uniforms.uColor.value = base;
    if (program.uniforms.uAccent) program.uniforms.uAccent.value = accent;
    if (program.uniforms.uAlpha) program.uniforms.uAlpha.value = next.additive ? 1 : 0.9;
    program.setBlendFunc(gl.ONE, next.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
  }
}

/** Builds a page's `ogl` stage into `host`. Returns null when WebGL is unavailable. */
export function createWebglStage(host: HTMLElement, initial: SceneColors, progress: { current: number }, config: StageConfig): StageHandle | null {
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: Math.min(window.devicePixelRatio, config.budget.maxDpr), antialias: false, depth: false }); } catch { return null; }
  const gl = renderer.gl;
  if (!gl) return null;
  created++;
  declaredCounts = config.declaredCounts;
  if (debugOn()) installDebug();
  host.appendChild(gl.canvas);
  gl.canvas.setAttribute("aria-hidden", "true");
  gl.clearColor(0, 0, 0, 0);
  // Debug only: count the draw calls the renderer really issues each frame.
  let drawCount = 0;
  if (debugOn()) for (const name of ["drawElements", "drawArrays"] as const) { const original = gl[name].bind(gl) as (...args: unknown[]) => void; (gl as unknown as Record<string, unknown>)[name] = (...args: unknown[]) => { drawCount++; original(...args); }; }

  const camera = new Camera(gl, { fov: config.view.fovDeg, near: config.view.near, far: config.view.far, aspect: 1 });
  const scene = new Transform();
  const content = config.build(gl, scene);
  for (const cluster of content.clusters) cluster.root.setParent(scene);
  builtCounts = content.clusters.map(c => c.instances);
  const programs = [...content.programs, ...content.clusters.flatMap(c => c.programs)];
  const activity = content.clusters.map(() => 0.3);
  const setColors = (next: SceneColors) => applySceneColors(gl, programs, next);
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
    camera.projectionMatrix[8] = config.view.shiftX; // frames the active cluster right of centre, leaving the left for the overlay text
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
    const pose = config.cameraAt(smooth);
    pointer.ox += (pointer.x * 0.7 - pointer.ox) * 0.05;
    pointer.oy += (pointer.y * 0.4 - pointer.oy) * 0.05;
    camera.position.set(pose.position[0] + pointer.ox, pose.position[1] - pointer.oy, pose.position[2]);
    camera.lookAt([...pose.target]);
    const seconds = (performance.now() - started) / 1000;
    const assemble = clamp01(smooth / config.assembleEnd);
    for (const program of programs) {
      if (program.uniforms.uTime) program.uniforms.uTime.value = seconds;
      if (program.uniforms.uAssemble) program.uniforms.uAssemble.value = assemble;
    }
    content.update?.(seconds, smooth, assemble);
    const current = config.pillarAt(smooth);
    content.clusters.forEach((cluster, i) => {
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
      for (const cluster of content.clusters) cluster.dispose();
      content.dispose?.();
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      disposed++;
    },
  };
}
