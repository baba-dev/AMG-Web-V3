"use client";
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

const vertex = `attribute vec2 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,0.,1.);}`;
// A time ruler: one tick per slot column, an hour tick every fourth. A wave of height travels along it, the pointer lifts the
// ticks beneath it, and scroll sweeps the wave across and settles the ruler flat as the intro leaves.
const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float uTime;uniform vec3 uColor;uniform vec2 uRes;uniform vec2 uPointer;uniform float uCell;uniform float uScroll;uniform float uMotion;uniform float uDpr;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){
 vec2 px=vUv*uRes;
 float col=floor(px.x/uCell);
 float dx=abs(fract(px.x/uCell)-.5)*uCell;
 float hour=1.-step(.5,mod(col,4.));
 float phase=uTime*uMotion*.35+uScroll*7.;
 float wave=.5+.5*sin(col*.28-phase+h(col)*.6);
 float cx=((col+.5)*uCell-uPointer.x*uRes.x)/uRes.y;
 float near=exp(-cx*cx*5.5)*uMotion;
 float base=mix(.05,.15,hour);
 float half_=(base*(.55+wave*1.1)+near*.3)*(1.-.6*uScroll);
 float dy=abs(vUv.y-.5);
 float aa=1.5*uDpr/uRes.y;
 float inTick=1.-smoothstep(half_,half_+aa,dy);
 float w=(hour>.5?1.5:1.)*uDpr*.75;
 float across=1.-smoothstep(w,w+1.4*uDpr,dx);
 float a=inTick*across*(.34+.66*near+.2*hour);
 float narrow=step(uCell/uDpr,15.);
 float mask=mix(mix(.38,1.,smoothstep(.15,.75,vUv.x)),.55,narrow);
 gl_FragColor=vec4(uColor,min(a*mask,mix(.5,.3,narrow))*(1.-.55*uScroll));
}`;

function parseRgb(value: string): [number, number, number] {
  const m = value.match(/[\d.]+/g);
  return m && m.length >= 3 ? [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255] : [0.5, 0.5, 0.5];
}

/**
 * Book a Meeting header field (ogl). Decorative: colour comes from the page ink in both themes, the pointer (or a slow drift on
 * touch) lifts the ruler, and scroll through the intro drives the wave. Paused offscreen or when the tab is hidden; reduced
 * motion renders one still frame; any failure leaves the CSS ruler in place.
 */
export default function IntroField({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    const section = node?.closest<HTMLElement>(".bk-intro");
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
      uniforms: { uTime: { value: 0 }, uColor: { value: ink() }, uRes: { value: [1, 1] }, uPointer: { value: [0.7, 0.5] }, uCell: { value: 18 }, uScroll: { value: 0 }, uMotion: { value: 1 }, uDpr: { value: 1 } },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    let visible = true, raf = 0, lost = false;
    const state = { x: 0.7, tx: 0.7, touched: false, scroll: 0, target: 0 };
    const measure = () => {
      const r = section.getBoundingClientRect();
      state.target = Math.min(1, Math.max(0, -r.top / Math.max(r.height, 1)));
    };
    const draw = (time: number) => {
      if (!reduce.matches && !state.touched) state.tx = 0.62 + 0.3 * Math.sin(time / 5200);
      state.x += (state.tx - state.x) * 0.07;
      state.scroll += (state.target - state.scroll) * 0.1;
      program.uniforms.uTime.value = reduce.matches ? 9 : time / 1000;
      program.uniforms.uMotion.value = reduce.matches ? 0 : 1;
      program.uniforms.uPointer.value = [state.x, 0.5];
      program.uniforms.uScroll.value = reduce.matches ? 0 : state.scroll;
      section.style.setProperty("--bk-scroll", reduce.matches ? "0" : state.scroll.toFixed(3));
      renderer.render({ scene: mesh });
      node.dataset.frames = String(Number(node.dataset.frames || 0) + 1);
    };
    const resize = () => {
      const w = Math.max(node.clientWidth, 1), h = Math.max(node.clientHeight, 1);
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [w * renderer.dpr, h * renderer.dpr];
      program.uniforms.uCell.value = (w < 768 ? 14 : 18) * renderer.dpr;
      program.uniforms.uDpr.value = renderer.dpr;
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
      state.touched = true;
      state.tx = (e.clientX - r.left) / Math.max(r.width, 1);
    };
    const onLeave = () => { state.touched = false; };
    const onScroll = () => { if (reduce.matches) return; measure(); kick(); };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); gl.canvas.remove(); onFail(); };
    const retheme = () => { program.uniforms.uColor.value = ink(); kick(); };
    resize();
    measure();
    const ro = new ResizeObserver(resize);
    ro.observe(node);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
    io.observe(node);
    const mo = new MutationObserver(retheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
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
      window.removeEventListener("scroll", onScroll);
      gl.canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", kick);
      reduce.removeEventListener("change", retheme);
      section.style.removeProperty("--bk-scroll");
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [onReady, onFail]);
  return <div ref={host} className="bk-intro__gl" />;
}
