"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";

/** Written by the console (no React renders), read every frame by the scene. */
export type SceneBus = {
  mode: number; prev: number; modeAt: number;
  charge: number; scroll: number;
  pulseAt: number; pulseX: number; pulseY: number;
  kickAt: number; sendAt: number;
};
export const createBus = (): SceneBus => ({ mode: 0, prev: 0, modeAt: -10, charge: 0, scroll: 0, pulseAt: -10, pulseX: 0, pulseY: 0, kickAt: -10, sendAt: -10 });

const vertex = `attribute vec2 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,0.,1.);}`;

// One field, six personalities. Every channel is a different way of reaching Muscat: converging rings (project), a time ruler
// (meeting), a dot lattice that ripples (question), two interfering sources (collaboration), rising steps (careers) and a
// switching grid (product). Charge (form completeness) brightens and tightens it, the pointer bends it, scroll rotates it,
// channel picks and keystrokes send shockwaves through it, and sending floods it outward.
const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float uTime;uniform vec2 uRes;uniform vec2 uPointer;uniform float uScroll;uniform float uCharge;
uniform float uMode;uniform float uPrev;uniform float uMix;uniform float uMotion;uniform float uDpr;
uniform float uPulseAge;uniform vec2 uPulseAt;uniform float uKickAge;uniform float uSendAge;
uniform vec3 uInk;uniform vec3 uAccent;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float line(float x,float w){return smoothstep(.5-w,.5,abs(fract(x)-.5));}
float pat(float m,vec2 q,vec2 c,float t,float ch){
 vec2 d0=q-c;float d=length(d0);
 if(m<.5){
  float rings=line(d*(7.+ch*5.)-t*.32,.07)*exp(-d*1.3);
  float spokes=line(atan(d0.y,d0.x)/6.2831*(18.+ch*18.),.045)*smoothstep(.08,.55,d)*exp(-d*1.1)*.55;
  return max(rings,spokes);
 }
 if(m<1.5){
  float x=q.x*26.;float id=floor(x+.5);
  float hour=1.-step(.5,mod(id,4.));
  float near=exp(-pow((q.x-c.x),2.)*7.);
  float h=(.025+.045*hour)*(.6+.9*(.5+.5*sin(id*.3-t*.9+hash(id)*.6)))+near*.13*(.4+ch);
  float tick=1.-smoothstep(.025,.085,abs(fract(x+.5)-.5));
  float m1=1.-smoothstep(h,h+.012,abs(q.y-c.y*.25));
  return tick*m1*(.45+.55*near+.2*hour);
 }
 if(m<2.5){
  float g=15.;vec2 id=floor(q*g);vec2 f=fract(q*g)-.5;
  float dd=length((id+.5)/g-c);
  float r=.07+.2*(.5+.5*sin(dd*9.-t*1.5))*(.4+ch*.6);
  return (1.-smoothstep(r-.05,r,length(f)))*exp(-dd*.9)*.9;
 }
 if(m<3.5){
  vec2 o=vec2(cos(t*.35),sin(t*.35))*.06;
  vec2 a=c+vec2(-.26,0.)+o;vec2 b=c+vec2(.26,0.)-o;
  float w=sin(length(q-a)*(26.+ch*10.)-t*1.3)+sin(length(q-b)*(26.+ch*10.)-t*1.3);
  return (1.-smoothstep(.0,.26,abs(w)))*exp(-d*1.15);
 }
 if(m<4.5){
  float x=q.x*13.;float id=floor(x);
  float hh=-.42+(.18+.75*hash(id+3.)*(.45+ch*.55)+.08*sin(t*.6+id))*.8;
  float y=q.y;
  float bar=(1.-smoothstep(.0,.015,y-hh))*(1.-smoothstep(.34,.45,abs(fract(x)-.5)));
  float top=(1.-smoothstep(.0,.014,abs(y-hh)))*(1.-smoothstep(.4,.5,abs(fract(x)-.5)));
  return bar*(.18+.2*line(y*34.,.12))*exp(-abs(q.x-c.x)*.9)+top*.9;
 }
 vec2 g=q*11.;vec2 id=floor(g);vec2 f=fract(g)-.5;
 float n=hash2(id);
 float on=step(.6-ch*.22,fract(n+t*.04*(.5+n)));
 float cell=1.-smoothstep(.36,.42,max(abs(f.x),abs(f.y)));
 float edge=cell-(1.-smoothstep(.3,.36,max(abs(f.x),abs(f.y))));
 return (on*cell*.55+edge*.5)*exp(-length((id+.5)/11.-c)*1.1);
}
void main(){
 float aspect=uRes.x/uRes.y;
 vec2 q=(vUv-.5)*vec2(aspect,1.);
 float rot=(uScroll-.5)*.9*uMotion;
 float cs=cos(rot),sn=sin(rot);
 q=mat2(cs,-sn,sn,cs)*q;
 vec2 p=(uPointer-.5)*vec2(aspect,1.);
 vec2 c=mix(vec2(.0,.02),p,.32*uMotion);
 float t=uTime*uMotion+uScroll*5.;
 float kick=exp(-uKickAge*5.5);
 float tt=t+kick*.8;
 float v=mix(pat(uPrev,q,c,tt,uCharge),pat(uMode,q,c,tt,uCharge),uMix);
 // bent by the pointer
 float pull=exp(-length(q-p)*4.);
 float a=v*(.62+.55*uCharge+.35*pull)*(1.+.7*kick);
 // shockwave from a channel pick
 float r=uPulseAge*.85;
 float pr=exp(-pow((length(q-(uPulseAt-.5)*vec2(aspect,1.))-r)*13.,2.))*exp(-uPulseAge*1.7);
 // send flood
 float sr=uSendAge*1.35;
 float sf=exp(-pow((length(q-c)-sr)*7.,2.))*exp(-uSendAge*.9)+(uSendAge<4.?exp(-length(q-c)*3.)*exp(-uSendAge*1.2)*.6:0.);
 float hot=clamp(pr*1.2+sf*1.2+uCharge*.32+kick*.25,0.,1.);
 float vig=smoothstep(.95,.25,length((vUv-.5)*vec2(1.,1.15)));
 float alpha=clamp(a+pr*.7+sf*.8,0.,.95)*vig;
 vec3 col=mix(uInk,uAccent,hot);
 gl_FragColor=vec4(col,alpha);
}`;

function parseRgb(value: string): [number, number, number] {
  const m = value.match(/[\d.]+/g);
  return m && m.length >= 3 ? [Number(m[0]) / 255, Number(m[1]) / 255, Number(m[2]) / 255] : [0.5, 0.5, 0.5];
}

/**
 * ogl field for the contact console. Decorative (aria-hidden). Colour is read from the page's computed ink/accent so it
 * follows both themes; paused offscreen/hidden; reduced motion paints still frames only when state changes; any failure
 * (no WebGL, lost context) calls onFail and the CSS pattern stays.
 */
export default function ConsoleScene({ bus, onReady, onFail }: { bus: MutableRefObject<SceneBus>; onReady: () => void; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    const stage = node?.closest<HTMLElement>("[data-cs-stage]");
    if (!node || !stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: Renderer;
    try { renderer = new Renderer({ alpha: true, premultipliedAlpha: false, dpr: Math.min(window.devicePixelRatio, 1.5), antialias: false }); } catch { onFail(); return; }
    const gl = renderer.gl;
    if (!gl) { onFail(); return; }
    gl.canvas.setAttribute("aria-hidden", "true");
    node.appendChild(gl.canvas);
    // Ink is the node's own colour; the accent is resolved through a probe so any CSS colour syntax works.
    const colours = () => {
      const probe = document.createElement("span");
      probe.style.color = "var(--cs-accent, currentColor)";
      node.appendChild(probe);
      const accent = getComputedStyle(probe).color;
      probe.remove();
      return { ink: parseRgb(getComputedStyle(node).color), accent: parseRgb(accent) };
    };
    const first = colours();
    const program = new Program(gl, {
      vertex, fragment, transparent: true,
      uniforms: {
        uTime: { value: 0 }, uRes: { value: [1, 1] }, uPointer: { value: [0.5, 0.5] }, uScroll: { value: 0 }, uCharge: { value: 0 },
        uMode: { value: 0 }, uPrev: { value: 0 }, uMix: { value: 1 }, uMotion: { value: 1 }, uDpr: { value: 1 },
        uPulseAge: { value: 99 }, uPulseAt: { value: [0.5, 0.5] }, uKickAge: { value: 99 }, uSendAge: { value: 99 },
        uInk: { value: first.ink }, uAccent: { value: first.accent },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    let visible = true, raf = 0, lost = false, ready = false;
    const st = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, touched: false, scroll: 0, charge: 0 };
    const draw = (ms: number) => {
      const now = ms / 1000;
      const b = bus.current;
      const still = reduce.matches;
      if (!still && !st.touched) { st.tx = 0.5 + 0.18 * Math.sin(now / 4.7); st.ty = 0.5 + 0.12 * Math.cos(now / 6.1); }
      st.x += (st.tx - st.x) * 0.07; st.y += (st.ty - st.y) * 0.07;
      st.scroll += (b.scroll - st.scroll) * 0.1;
      st.charge += (b.charge - st.charge) * 0.08;
      const u = program.uniforms;
      u.uTime.value = still ? 9 : now;
      u.uMotion.value = still ? 0 : 1;
      u.uPointer.value = [st.x, 1 - st.y];
      u.uScroll.value = still ? 0.5 : st.scroll;
      u.uCharge.value = st.charge;
      u.uMode.value = b.mode; u.uPrev.value = b.prev;
      const k = still ? 1 : Math.min(1, Math.max(0, (now - b.modeAt) / 0.9));
      u.uMix.value = k * k * (3 - 2 * k);
      u.uPulseAge.value = still ? 99 : now - b.pulseAt;
      u.uPulseAt.value = [b.pulseX, b.pulseY];
      u.uKickAge.value = still ? 99 : now - b.kickAt;
      u.uSendAge.value = still ? 99 : now - b.sendAt;
      renderer.render({ scene: mesh });
      node.dataset.frames = String(Number(node.dataset.frames || 0) + 1);
      if (!ready) { ready = true; onReady(); }
    };
    const resize = () => {
      const w = Math.max(node.clientWidth, 1), h = Math.max(node.clientHeight, 1);
      renderer.setSize(w, h);
      program.uniforms.uRes.value = [w, h];
      program.uniforms.uDpr.value = renderer.dpr;
      if (reduce.matches) draw(0);
    };
    const loop = (ms: number) => {
      raf = 0;
      if (lost || !visible || document.hidden || reduce.matches) return;
      draw(ms);
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (reduce.matches) { draw(performance.now()); return; }
      if (!raf && visible && !document.hidden && !lost) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      if (e.clientX < r.left - 40 || e.clientX > r.right + 40 || e.clientY < r.top - 40 || e.clientY > r.bottom + 40) { st.touched = false; return; }
      st.touched = true;
      st.tx = (e.clientX - r.left) / Math.max(r.width, 1);
      st.ty = (e.clientY - r.top) / Math.max(r.height, 1);
    };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); gl.canvas.remove(); onFail(); };
    const retheme = () => { const c = colours(); program.uniforms.uInk.value = c.ink; program.uniforms.uAccent.value = c.accent; kick(); };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(node);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; node.dataset.live = String(visible); kick(); });
    io.observe(node);
    const mo = new MutationObserver(retheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const onReduce = () => kick();
    gl.canvas.addEventListener("webglcontextlost", onLost);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", kick);
    reduce.addEventListener("change", onReduce);
    // The console pokes the bus; a cheap listener wakes still-frame (reduced motion) renders on state changes.
    const wake = () => kick();
    stage.addEventListener("cs:wake", wake);
    kick();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      gl.canvas.removeEventListener("webglcontextlost", onLost);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", kick);
      reduce.removeEventListener("change", onReduce);
      stage.removeEventListener("cs:wake", wake);
      gl.canvas.remove();
      renderer.gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [bus, onReady, onFail]);
  return <div ref={host} className="cs-scene" />;
}
