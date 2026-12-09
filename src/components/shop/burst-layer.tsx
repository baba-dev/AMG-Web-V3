"use client";
import { useEffect } from "react";
import { BURST_EVENT } from "./shop-burst";

/**
 * One OGL canvas for the whole shop, created only on the first add-to-basket and idle between bursts.
 * A guilloché ring expands from the pressed button and fades. Skipped for reduced motion and without WebGL; purely decorative.
 */
export default function BurstLayer() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let teardown: (() => void) | null = null;
    let booting: Promise<void> | null = null;
    let fire: ((x: number, y: number) => void) | null = null;

    const boot = async () => {
      const { Renderer, Program, Mesh, Triangle } = await import("ogl");
      let renderer: InstanceType<typeof Renderer>;
      try { renderer = new Renderer({ alpha: true, premultipliedAlpha: false, antialias: false, dpr: Math.min(window.devicePixelRatio, 1.5) }); } catch { return; }
      const gl = renderer.gl;
      if (!gl) return;
      const canvas = gl.canvas as HTMLCanvasElement;
      canvas.setAttribute("aria-hidden", "true");
      Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "40", display: "none" });
      document.body.appendChild(canvas);
      gl.clearColor(0, 0, 0, 0);
      const program = new Program(gl, {
        vertex: `attribute vec2 position;attribute vec2 uv;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,0.,1.);}`,
        fragment: `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes,uOrigin;uniform float uT;uniform vec3 uColor;
void main(){
  vec2 p=vUv*uRes-uOrigin;
  float r=length(p),a=atan(p.y,p.x);
  float front=uT*min(uRes.x,520.)*.9;
  float d=abs(r-front-sin(a*9.+uT*6.)*7.);
  float ring=smoothstep(44.,0.,d);
  float hair=smoothstep(.38,.5,abs(fract(r*.22-uT*3.)-.5));
  float fade=pow(1.-uT,1.6);
  float inner=smoothstep(30.,0.,abs(r-front*.62))*.55;
  float alpha=(ring+inner)*(.55+.45*hair)*fade;
  gl_FragColor=vec4(uColor,alpha);
}`,
        uniforms: { uRes: { value: [1, 1] }, uOrigin: { value: [0, 0] }, uT: { value: 0 }, uColor: { value: [0.5, 0.5, 0.5] } },
        transparent: true, depthTest: false,
      });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const ink = () => {
        if (!ctx) return [0.5, 0.5, 0.5];
        ctx.fillStyle = "#808080"; ctx.fillStyle = getComputedStyle(document.body).color; ctx.clearRect(0, 0, 1, 1); ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data; return [r / 255, g / 255, b / 255];
      };
      let raf = 0, start = 0;
      const frame = (now: number) => {
        const t = Math.min((now - start) / 900, 1);
        program.uniforms.uT.value = t;
        renderer.render({ scene: mesh });
        if (t < 1) raf = requestAnimationFrame(frame); else { raf = 0; canvas.style.display = "none"; }
      };
      fire = (x, y) => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        program.uniforms.uRes.value = [gl.canvas.width, gl.canvas.height];
        const k = gl.canvas.width / window.innerWidth;
        program.uniforms.uOrigin.value = [x * k, (window.innerHeight - y) * k];
        program.uniforms.uColor.value = ink();
        canvas.style.display = "block";
        start = performance.now();
        if (!raf) raf = requestAnimationFrame(frame);
      };
      teardown = () => { cancelAnimationFrame(raf); canvas.remove(); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
    };

    const on = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
      if (fire) { fire(x, y); return; }
      booting ??= boot();
      void booting.then(() => fire?.(x, y));
    };
    window.addEventListener(BURST_EVENT, on);
    return () => { window.removeEventListener(BURST_EVENT, on); teardown?.(); };
  }, []);
  return null;
}
