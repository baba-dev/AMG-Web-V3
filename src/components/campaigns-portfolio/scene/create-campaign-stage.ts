import { Geometry, Mesh, Program, Renderer } from "ogl";
import { clamp01 } from "@/lib/widget-kit";
import { parseColor, type Rgb } from "@/components/pillar-stage/scene-colors";
import { fragment, vertex } from "./shaders";

/** `p` is hero scroll progress (0..1); `active` is the lane the reel is on (0..3, fractional while moving). */
export type CampaignProgress = { p: number; active: number };
export type CampaignColors = { ink: Rgb; additive: boolean; lanes: readonly [Rgb, Rgb, Rgb, Rgb] };
export type CampaignStage = { setColors(colors: CampaignColors): void; dispose(): void; readonly frames: number };

type Debug = { frames(): number; canvases(): number; glErrors(): number };
declare global { interface Window { __crDebug?: Debug } }
let totalFrames = 0, glErrors = 0;
const debugOn = () => typeof window !== "undefined" && new URLSearchParams(location.search).has("crdebug");

/** Reads theme tokens and lane colours from the host. Dark theme (light ink) glows additively. */
export function readCampaignColors(host: HTMLElement, lanes: readonly string[]): CampaignColors {
  const style = getComputedStyle(host);
  const ink = parseColor(style.getPropertyValue("--aiwa-paper-ink"));
  const additive = 0.2126 * ink[0] + 0.7152 * ink[1] + 0.0722 * ink[2] > 0.5;
  return { ink, additive, lanes: lanes.map(parseColor) as unknown as CampaignColors["lanes"] };
}

/**
 * The hero field: one points mesh, one draw call. Same lifecycle rules as the shared stage:
 * DPR cap, IntersectionObserver and visibility pause, full disposal. Returns null when WebGL is unavailable.
 */
export function createCampaignStage(host: HTMLElement, initial: CampaignColors, progress: CampaignProgress, options: { motion: boolean }): CampaignStage | null {
  // ogl logs a console error instead of throwing when no context can be made, so probe quietly first.
  const probe = document.createElement("canvas");
  if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return null;
  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: Math.min(window.devicePixelRatio, 1.5), antialias: false, depth: false }); } catch { return null; }
  const gl = renderer.gl;
  if (!gl) return null;
  host.appendChild(gl.canvas);
  gl.canvas.setAttribute("aria-hidden", "true");
  gl.clearColor(0, 0, 0, 0);

  const count = host.clientWidth < 640 ? 700 : 1400;
  const position = new Float32Array(count * 3), rand = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    position[i * 3] = Math.random() * 2 - 1; position[i * 3 + 1] = Math.random() * 2 - 1; position[i * 3 + 2] = i % 4;
    rand[i] = Math.random();
  }
  const geometry = new Geometry(gl, { position: { size: 3, data: position }, aRand: { size: 1, data: rand } });
  const program = new Program(gl, {
    vertex, fragment, transparent: true, depthTest: false, depthWrite: false, cullFace: false,
    uniforms: {
      uTime: { value: 0 }, uGather: { value: 0 }, uFan: { value: 0 }, uActive: { value: 0 }, uAspect: { value: 1 },
      uDpr: { value: renderer.dpr }, uSize: { value: 4 }, uMotion: { value: options.motion ? 1 : 0 }, uInkMix: { value: 0 },
      uPointer: { value: [9, 9] }, uInk: { value: [1, 1, 1] },
      uLane0: { value: [1, 1, 1] }, uLane1: { value: [1, 1, 1] }, uLane2: { value: [1, 1, 1] }, uLane3: { value: [1, 1, 1] },
    },
  });
  const mesh = new Mesh(gl, { geometry, program, mode: gl.POINTS });
  const setColors = (c: CampaignColors) => {
    program.uniforms.uInk.value = c.ink;
    c.lanes.forEach((rgb, i) => { program.uniforms[`uLane${i}`].value = rgb; });
    program.uniforms.uInkMix.value = c.additive ? 0 : 0.28;
    program.setBlendFunc(gl.ONE, c.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
  };
  setColors(initial);

  const pointer = { x: 9, y: 9 };
  const fine = options.motion && matchMedia("(pointer:fine)").matches;
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1; pointer.y = -(((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1);
  };
  if (fine) window.addEventListener("pointermove", onPointer, { passive: true });

  const resize = () => {
    const w = Math.max(host.clientWidth, 1), h = Math.max(host.clientHeight, 1);
    renderer.setSize(w, h);
    program.uniforms.uAspect.value = w / h;
    program.uniforms.uSize.value = w < 640 ? 3 : 4;
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let frames = 0, raf = 0, visible = true, last = 0, elapsed = 0;
  let gather = 0, fan = 0, active = progress.active;
  const render = (time: number) => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((time - (last || time)) / 1000, 0.1);
    last = time;
    if (options.motion) elapsed += dt;
    const k = 1 - Math.exp(-dt * 6);
    gather += (clamp01(progress.p * 2.2) - gather) * k;
    fan += (clamp01((progress.p - 0.15) * 2.2) - fan) * k;
    active += (progress.active - active) * k;
    const u = program.uniforms;
    u.uTime.value = elapsed; u.uGather.value = gather; u.uFan.value = fan; u.uActive.value = active;
    u.uPointer.value = [pointer.x, pointer.y];
    renderer.render({ scene: mesh });
    frames++; totalFrames++;
    if (debugOn() && frames % 20 === 0 && gl.getError() !== gl.NO_ERROR) glErrors++;
    raf = requestAnimationFrame(render);
  };
  const kick = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(render); } };
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; kick(); });
  io.observe(host);
  document.addEventListener("visibilitychange", kick);
  if (debugOn()) window.__crDebug = { frames: () => totalFrames, canvases: () => document.querySelectorAll("[data-cr-canvas-host] canvas").length, glErrors: () => glErrors };
  kick();

  return {
    setColors,
    get frames() { return frames; },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", kick);
      window.removeEventListener("pointermove", onPointer);
      geometry.remove(); program.remove();
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
