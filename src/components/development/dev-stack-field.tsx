"use client";
import { useEffect, useRef } from "react";
import { Renderer, Camera, Transform, Geometry, Program, Mesh } from "ogl";

const LAYERS = 4, GRID = 26, GAP = 0.72, SPAN = 1.15;

// Four layers of points, one per part of a software stack (interface, services, cloud, hardware). The pointer lifts the points
// beneath it; each layer follows with more lag than the one above, so the touch travels down the stack like a request.
const dotVertex = `
attribute vec3 position;attribute vec3 aData;
uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;
uniform float uTime;uniform float uDpr;uniform float uMotion;uniform float uAspect;
uniform vec2 uP0;uniform vec2 uP1;uniform vec2 uP2;uniform vec2 uP3;
varying float vLayer;varying float vNear;varying float vFade;
void main(){
 float layer=aData.x;
 vec3 p=position;
 float swell=sin(p.x*2.6+p.z*1.9-uTime*.55+layer*1.4)*.5+.5;
 p.y+=(swell-.5)*.04*uMotion;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 vec4 c=projectionMatrix*mv;
 vec2 ptr=layer<.5?uP0:(layer<1.5?uP1:(layer<2.5?uP2:uP3));
 vec2 d=(c.xy/c.w-ptr)*vec2(uAspect,1.);
 float near=exp(-dot(d,d)*7.)*uMotion;
 mv.xyz+=normalize(-mv.xyz)*near*.55;
 gl_Position=projectionMatrix*mv;
 float depth=1./max(-mv.z,.5);
 gl_PointSize=uDpr*(1.9+near*6.+swell*.9)*depth*4.4;
 vLayer=layer;vNear=near;
 vFade=1.-smoothstep(.62,1.05,length(position.xz)/${SPAN.toFixed(2)});
}`;
const dotFragment = `
precision mediump float;
varying float vLayer;varying float vNear;varying float vFade;
uniform vec3 uInk;uniform vec3 uC0;uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;
void main(){
 float r=length(gl_PointCoord-.5);
 float a=1.-smoothstep(.22,.5,r);
 vec3 col=vLayer<.5?uC0:(vLayer<1.5?uC1:(vLayer<2.5?uC2:uC3));
 col=mix(col,uInk,vNear*.55);
 gl_FragColor=vec4(col,a*vFade*(.5+.5*vNear));
}`;
// Vertical columns join the layers; a short packet of light runs up each one, like a request crossing the stack.
const lineVertex = `
attribute vec3 position;attribute vec2 aLine;
uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;uniform float uTime;uniform float uMotion;
varying float vPacket;varying float vFade;
void main(){
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 float run=fract(uTime*.16*uMotion+aLine.y);
 vPacket=smoothstep(.16,0.,abs(aLine.x-run))*uMotion;
 vFade=1.-smoothstep(.5,1.05,length(position.xz)/${SPAN.toFixed(2)});
}`;
const lineFragment = `
precision mediump float;
varying float vPacket;varying float vFade;
uniform vec3 uInk;uniform vec3 uAccent;
void main(){
 vec3 col=mix(uInk,uAccent,vPacket);
 gl_FragColor=vec4(col,(.16+vPacket*.7)*vFade);
}`;

function parseRgb(value: string): [number, number, number] {
  const hex = value.trim().match(/^#([0-9a-f]{6})$/i);
  if (hex) { const n = parseInt(hex[1], 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
  const m = value.match(/[\d.]+/g);
  return m && m.length >= 3 ? [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255] : [0.5, 0.5, 0.5];
}

function buildDots() {
  const pos: number[] = [], data: number[] = [];
  for (let l = 0; l < LAYERS; l++) for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) {
    pos.push(((i / (GRID - 1)) * 2 - 1) * SPAN, (l - (LAYERS - 1) / 2) * GAP, ((j / (GRID - 1)) * 2 - 1) * SPAN);
    data.push(l, i, j);
  }
  return { position: { size: 3, data: new Float32Array(pos) }, aData: { size: 3, data: new Float32Array(data) } };
}

function buildColumns() {
  const pos: number[] = [], line: number[] = [];
  const cols = 5;
  for (let i = 0; i < cols; i++) for (let j = 0; j < cols; j++) {
    const x = ((i + 0.5) / cols * 2 - 1) * SPAN, z = ((j + 0.5) / cols * 2 - 1) * SPAN;
    const seed = ((i * 7 + j * 13) % 17) / 17;
    for (let l = 0; l < LAYERS - 1; l++) {
      pos.push(x, (l - (LAYERS - 1) / 2) * GAP, z, x, (l + 1 - (LAYERS - 1) / 2) * GAP, z);
      line.push(l / (LAYERS - 1), seed, (l + 1) / (LAYERS - 1), seed);
    }
  }
  return { position: { size: 3, data: new Float32Array(pos) }, aLine: { size: 2, data: new Float32Array(line) } };
}

/**
 * Development hero field (ogl). Decorative: colours come from the page tokens in both themes, the pointer (or a slow drift on
 * touch) lifts the stack and tilts it, and each layer trails the one above. Paused offscreen or when the tab is hidden;
 * reduced motion draws one still frame; any failure leaves the CSS dot grid in place.
 */
export default function DevStackField({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    const section = node?.closest<HTMLElement>(".tech-hero");
    if (!node || !section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: Renderer;
    try { renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr: Math.min(window.devicePixelRatio, 1.5), antialias: false }); } catch { onFail(); return; }
    const gl = renderer.gl;
    if (!gl) { onFail(); return; }
    gl.canvas.setAttribute("aria-hidden", "true");
    node.appendChild(gl.canvas);

    const camera = new Camera(gl, { fov: 32, near: 0.1, far: 20 });
    camera.position.set(0, 0.15, 5.2);
    camera.lookAt([0, 0, 0]);
    const scene = new Transform();
    const stack = new Transform();
    stack.setParent(scene);

    const tokens = () => {
      const cs = getComputedStyle(node);
      return { ink: parseRgb(cs.color), c: ["--t-blue", "--t-violet", "--t-pink", "--t-cyan"].map(k => parseRgb(cs.getPropertyValue(k))) };
    };
    const t0 = tokens();
    const shared = { uTime: { value: 0 }, uMotion: { value: 1 }, uInk: { value: t0.ink } };
    const dotProgram = new Program(gl, {
      vertex: dotVertex, fragment: dotFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { ...shared, uDpr: { value: 1 }, uAspect: { value: 1 }, uP0: { value: [0, 0] }, uP1: { value: [0, 0] }, uP2: { value: [0, 0] }, uP3: { value: [0, 0] }, uC0: { value: t0.c[0] }, uC1: { value: t0.c[1] }, uC2: { value: t0.c[2] }, uC3: { value: t0.c[3] } },
    });
    const lineProgram = new Program(gl, {
      vertex: lineVertex, fragment: lineFragment, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { ...shared, uAccent: { value: t0.c[1] } },
    });
    const dots = new Mesh(gl, { mode: gl.POINTS, geometry: new Geometry(gl, buildDots()), program: dotProgram });
    const lines = new Mesh(gl, { mode: gl.LINES, geometry: new Geometry(gl, buildColumns()), program: lineProgram });
    dots.setParent(stack);
    lines.setParent(stack);

    let visible = true, raf = 0, lost = false;
    // Pointer in the canvas's own NDC; each layer's copy trails it with a different lag.
    const state = { tx: 0.35, ty: 0.05, touched: false, lag: [[.35, .05], [.35, .05], [.35, .05], [.35, .05]], rx: 0, ry: 0 };
    const rates = [0.2, 0.12, 0.075, 0.045];
    const draw = (time: number) => {
      const still = reduce.matches;
      if (!still && !state.touched) { state.tx = 0.3 + 0.35 * Math.sin(time / 4300); state.ty = 0.1 + 0.25 * Math.sin(time / 3300 + 1); }
      state.lag.forEach((p, i) => { p[0] += (state.tx - p[0]) * rates[i]; p[1] += (state.ty - p[1]) * rates[i]; });
      dotProgram.uniforms.uP0.value = state.lag[0];
      dotProgram.uniforms.uP1.value = state.lag[1];
      dotProgram.uniforms.uP2.value = state.lag[2];
      dotProgram.uniforms.uP3.value = state.lag[3];
      state.ry += ((-0.5 + state.tx * 0.3) - state.ry) * 0.05;
      state.rx += ((0.46 - state.ty * 0.1) - state.rx) * 0.05;
      stack.rotation.y = state.ry + (still ? 0 : time / 1000 * 0.03);
      stack.rotation.x = state.rx;
      shared.uTime.value = still ? 9 : time / 1000;
      shared.uMotion.value = still ? 0 : 1;
      renderer.render({ scene, camera });
      node.dataset.frames = String(Number(node.dataset.frames || 0) + 1);
    };
    const resize = () => {
      const w = Math.max(node.clientWidth, 1), h = Math.max(node.clientHeight, 1);
      renderer.setSize(w, h);
      camera.perspective({ aspect: w / h });
      dotProgram.uniforms.uDpr.value = renderer.dpr;
      dotProgram.uniforms.uAspect.value = w / h;
      // Narrow canvases need the camera further back so the stack still fits its width.
      camera.position.z = w / h < 1 ? 5.2 / Math.min(1, (w / h) * 1.15) : 5.2;
      if (reduce.matches) draw(0);
    };
    const loop = (time: number) => {
      raf = 0;
      if (lost || !visible || document.hidden || reduce.matches) return;
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (reduce.matches) { draw(0); return; }
      if (!raf && visible && !document.hidden && !lost) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = node.getBoundingClientRect();
      state.touched = true;
      state.tx = Math.max(-1.2, Math.min(1.2, ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1));
      state.ty = Math.max(-1.2, Math.min(1.2, -(((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1)));
    };
    const onLeave = () => { state.touched = false; };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); gl.canvas.remove(); onFail(); };
    const retheme = () => {
      const t = tokens();
      shared.uInk.value = t.ink;
      ["uC0", "uC1", "uC2", "uC3"].forEach((k, i) => { dotProgram.uniforms[k].value = t.c[i]; });
      lineProgram.uniforms.uAccent.value = t.c[1];
      kick();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(node);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
    io.observe(node);
    const mo = new MutationObserver(retheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    gl.canvas.addEventListener("webglcontextlost", onLost);
    document.addEventListener("visibilitychange", kick);
    reduce.addEventListener("change", retheme);
    draw(performance.now());
    onReady();
    kick();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect(); mo.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      gl.canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", kick);
      reduce.removeEventListener("change", retheme);
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [onReady, onFail]);
  return <div ref={host} className="tech-stack__gl" />;
}
