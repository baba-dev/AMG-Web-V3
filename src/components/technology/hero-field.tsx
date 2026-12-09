"use client";
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

const vertex = `attribute vec2 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,0.,1.);}`;
const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float uTime;uniform vec3 uColor;uniform vec2 uRes;uniform vec2 uPointer;uniform float uCell;uniform float uMotion;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// One orthogonal trace "bus" per row and per column, lane offset fixed per row/column so neighbouring cells join.
float hasH(vec2 id){return step(.46,h(id+vec2(3.7,1.3)));}
float hasV(vec2 id){return step(.5,h(id+vec2(9.1,5.9)));}
float line(float d,float w,float aa){return 1.-smoothstep(w,w+aa,d);}
void main(){
 vec2 px=vUv*uRes;
 vec2 p=px/uCell;vec2 id=floor(p);vec2 f=fract(p);
 float aa=1.6/uCell;float w=.9/uCell;
 float laneY=.2+.6*h(vec2(id.y,2.));float laneX=.2+.6*h(vec2(id.x,7.));
 float eh=hasH(id);float ev=hasV(id);
 float dh=abs(f.y-laneY);float dv=abs(f.x-laneX);
 float t=uTime*uMotion;
 // travelling signal dashes along each live trace
 float sh=pow(fract(p.x*.22-t*(.05+.05*h(vec2(id.y,4.)))+h(vec2(id.y,6.))*9.),7.);
 float sv=pow(fract(p.y*.22-t*(.05+.05*h(vec2(id.x,8.)))+h(vec2(id.x,3.))*9.),7.);
 float trace=eh*line(dh,w,aa)*(.5+1.7*sh)+ev*line(dv,w,aa)*(.5+1.7*sv);
 // pads where a bus starts or crosses another
 vec2 pc=vec2(laneX,laneY);
 float cross=eh*ev;
 float startH=eh*(1.-hasH(id-vec2(1.,0.)));float startV=ev*(1.-hasV(id-vec2(0.,1.)));
 float padMask=max(cross,max(startH,startV));
 float padD=length(f-pc);
 float pad=padMask*(line(abs(padD-3.6/uCell),w,aa)+ .8*line(padD,1.6/uCell,aa));
 // the pointer lights the nearby circuit
 float near=1.-smoothstep(0.,300.,length(px-uPointer*uRes));
 float live=.42+.58*near;
 float a=(trace*.8+pad*1.2)*live*uMotion+(trace*.8+pad*1.2)*.3*(1.-uMotion);
 // keep the headline side calm, let the right and the top edge carry the energy
 float mask=mix(.3,1.,smoothstep(.2,.8,vUv.x))*mix(.55,1.,smoothstep(.0,.6,vUv.y));
 gl_FragColor=vec4(uColor,min(a*mask,.62));
}`;

/** Parses "rgb(r, g, b)" / "rgba(r, g, b, a)" from a computed colour. */
function parseRgb(value: string): [number, number, number] {
  const m = value.match(/[\d.]+/g);
  return m && m.length >= 3 ? [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255] : [0.5, 0.5, 0.5];
}

/**
 * The Development portfolio hero's ogl circuit field: orthogonal traces and pads with signal pulses and a pointer glow.
 * Fully decorative. Colours come from the page ink token in both themes; paused offscreen or when the tab is hidden;
 * reduced motion renders a single still frame; the context is disposed on unmount. Any failure leaves the CSS lattice in place.
 */
export default function HeroField({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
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
    const ink = () => parseRgb(getComputedStyle(node).color);
    const program = new Program(gl, {
      vertex, fragment, transparent: true,
      uniforms: { uTime: { value: 0 }, uColor: { value: ink() }, uRes: { value: [1, 1] }, uPointer: { value: [0.72, 0.4] }, uCell: { value: 64 }, uMotion: { value: 1 } },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    let visible = true, raf = 0, lost = false;
    const pointer = { x: 0.72, y: 0.4, tx: 0.72, ty: 0.4, touched: false };
    const draw = (time: number) => {
      if (!reduce.matches && !pointer.touched) { pointer.tx = 0.62 + 0.28 * Math.sin(time / 5200); pointer.ty = 0.5 + 0.3 * Math.sin(time / 3700 + 1); }
      pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06;
      program.uniforms.uTime.value = reduce.matches ? 12 : time / 1000;
      program.uniforms.uMotion.value = reduce.matches ? 0 : 1;
      program.uniforms.uPointer.value = [pointer.x, pointer.y];
      renderer.render({ scene: mesh });
      node.dataset.frames = String(Number(node.dataset.frames || 0) + 1);
    };
    const resize = () => {
      const w = Math.max(node.clientWidth, 1), h = Math.max(node.clientHeight, 1);
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [w * renderer.dpr, h * renderer.dpr];
      program.uniforms.uCell.value = (w < 768 ? 48 : 64) * renderer.dpr;
      if (reduce.matches) draw(0);
    };
    const loop = (time: number) => {
      raf = 0;
      if (lost || !visible || document.hidden || reduce.matches) return;
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (reduce.matches) { program.uniforms.uColor.value = ink(); draw(0); return; }
      if (!raf && visible && !document.hidden && !lost) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      pointer.touched = true;
      pointer.tx = (e.clientX - r.left) / Math.max(r.width, 1);
      pointer.ty = 1 - (e.clientY - r.top) / Math.max(r.height, 1);
    };
    const onLeave = () => { pointer.touched = false; };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); gl.canvas.remove(); onFail(); };
    const retheme = () => { program.uniforms.uColor.value = ink(); kick(); };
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
  return <div ref={host} className="tech-hero__gl" />;
}
