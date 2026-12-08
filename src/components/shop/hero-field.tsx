"use client";
import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

export type HeroFieldVariant = "shop" | "checkout" | "thanks";

/** Per-page character. Shop is the open banknote rosette; checkout is calmer so the form stays the focus; thanks pulses once when paid. */
const looks: Record<HeroFieldVariant, { freq: number; amp: number; opacity: number; seed: number }> = {
  shop: { freq: 34, amp: 1, opacity: 0.34, seed: 0 },
  checkout: { freq: 44, amp: 0.45, opacity: 0.22, seed: 2.1 },
  thanks: { freq: 30, amp: 0.8, opacity: 0.32, seed: 4.2 },
};

const vertex = `attribute vec2 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,0.,1.);}`;
const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float uTime,uFreq,uAmp,uOpacity,uSeed,uPulse;
uniform vec2 uRes,uCenter,uPointer;
uniform vec3 uColor;
float hair(float w){float d=abs(fract(w)-.5);return smoothstep(.36,.47,d);}
void main(){
  vec2 p=(vUv-uCenter)*vec2(uRes.x/uRes.y,1.)+uPointer*.05;
  float r=length(p),a=atan(p.y,p.x),t=uTime*.1+uSeed;
  float w1=r*uFreq+sin(a*7.+t*2.)*uAmp*1.6+sin(a*3.-t)*uAmp;
  float w2=r*uFreq*1.04+sin(a*11.-t*1.5)*uAmp*1.2+.5;
  float l=max(hair(w1),hair(w2)*.6);
  float mask=smoothstep(.9,.12,r);
  float ring=exp(-pow((r-uPulse*1.1)*7.,2.))*(1.-uPulse)*step(.001,uPulse);
  float alpha=(l*mask+ring*.55)*uOpacity;
  gl_FragColor=vec4(uColor,alpha);
}`;

/** Resolves any computed CSS colour (rgb, oklch, color()) to 0..1 sRGB by letting a 1px 2D canvas convert it. */
function readColor(node: HTMLElement): [number, number, number] {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return [0.5, 0.5, 0.5];
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#808080";
  ctx.fillStyle = getComputedStyle(node).color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

/**
 * Original OGL hero artwork. Lazy-loaded (see hero-field-loader), tinted from the theme ink colour, paused offscreen and in
 * hidden tabs, one static frame under reduced motion, fully disposed on unmount. Decorative only: all page content is real HTML.
 */
export default function HeroField({ variant = "shop", celebrate = false }: { variant?: HeroFieldVariant; celebrate?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const pulse = useRef<(() => void) | null>(null);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const look = looks[variant];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let renderer: Renderer;
    try { renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr: coarse ? 1 : Math.min(window.devicePixelRatio, 1.5), antialias: false }); } catch { return; }
    const gl = renderer.gl;
    if (!gl) return;
    node.appendChild(gl.canvas);
    gl.canvas.setAttribute("aria-hidden", "true");
    const program = new Program(gl, {
      vertex, fragment, transparent: true,
      uniforms: {
        uTime: { value: 0 }, uFreq: { value: look.freq }, uAmp: { value: look.amp }, uOpacity: { value: look.opacity }, uSeed: { value: look.seed },
        uPulse: { value: 0 }, uRes: { value: [1, 1] }, uCenter: { value: [0.76, 0.5] }, uPointer: { value: [0, 0] }, uColor: { value: readColor(node) },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    let visible = true, raf = 0, pulseStart = -1;
    const px = [0, 0], target = [0, 0];
    const draw = (time: number) => {
      const u = program.uniforms;
      u.uTime.value = reduced ? 0 : time / 1000;
      px[0] += (target[0] - px[0]) * 0.06; px[1] += (target[1] - px[1]) * 0.06;
      u.uPointer.value = [px[0], px[1]];
      if (pulseStart >= 0) {
        const k = Math.min(1, (time - pulseStart) / 1600);
        u.uPulse.value = k;
        if (k >= 1) { pulseStart = -1; u.uPulse.value = 0; }
      }
      renderer.render({ scene: mesh });
    };
    const resize = () => {
      const w = node.clientWidth, h = node.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [w, h];
      const narrow = w < h * 1.1;
      program.uniforms.uCenter.value = narrow ? [0.5, 0.8] : [0.76, 0.5];
      // Behind the copy on narrow screens the lines stay quieter so text keeps its contrast.
      program.uniforms.uOpacity.value = look.opacity * (narrow ? 0.55 : 1);
      draw(performance.now());
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(node);

    const loop = (time: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!reduced && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
    io.observe(node);
    document.addEventListener("visibilitychange", kick);

    // Theme changes recolour the lines and repaint the still frame.
    const mo = new MutationObserver(() => { program.uniforms.uColor.value = readColor(node); draw(performance.now()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const hero = node.parentElement?.parentElement ?? node;
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      target[0] = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 2;
      target[1] = -((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2;
    };
    if (!reduced && !coarse) hero.addEventListener("pointermove", onMove);

    pulse.current = () => { pulseStart = performance.now(); if (reduced) { for (let i = 0; i < 1; i++) draw(pulseStart + 800); pulseStart = -1; program.uniforms.uPulse.value = 0; } else kick(); };
    kick();
    return () => {
      pulse.current = null;
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect(); mo.disconnect();
      document.removeEventListener("visibilitychange", kick);
      hero.removeEventListener("pointermove", onMove);
      gl.canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [variant]);

  useEffect(() => { if (celebrate) pulse.current?.(); }, [celebrate]);

  return <div ref={host} className="shop-hero__canvas" />;
}
