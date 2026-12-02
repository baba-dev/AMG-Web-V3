"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type Lenis from "lenis";
import type { WidgetMode } from "@/lib/widget-kit";
import { useWidgetMode } from "./use-widget-mode";

type RuntimeValue = { mode: WidgetMode; lenis: Lenis | null };
const RuntimeContext = createContext<RuntimeValue>({ mode: "static", lenis: null });
export function useScrollRuntime() { return useContext(RuntimeContext); }

/** Test hook, present only with `?widgetdebug` in the URL. */
export type WidgetDebug = {
  triggers?: () => number; lenis?: () => boolean; stopLenis?: () => void;
  stage?: () => { start: number; end: number };
};
declare global { interface Window { __widgetDebug?: WidgetDebug } }
export function widgetDebug(): WidgetDebug | null {
  if (typeof window === "undefined" || !new URLSearchParams(location.search).has("widgetdebug")) return null;
  return (window.__widgetDebug ??= {});
}

type ScrollTriggerModule = typeof import("gsap/ScrollTrigger").ScrollTrigger;
let activeTrigger: ScrollTriggerModule | null = null;
let activeLenis: Lenis | null = null;

/** Owns the Lenis + ScrollTrigger lifecycle for a route that uses widget-kit. Heavy code loads only in "fly" mode. */
export function ScrollRuntime({ children }: { children: ReactNode }) {
  const mode = useWidgetMode();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const debug = widgetDebug();
    if (!debug) return;
    debug.triggers = () => activeTrigger?.getAll().length ?? 0;
    debug.lenis = () => activeLenis !== null;
    debug.stopLenis = () => activeLenis?.stop();
  }, []);

  useEffect(() => {
    if (mode !== "fly") return;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: LenisCtor }] = await Promise.all([
        import("gsap"), import("gsap/ScrollTrigger"), import("lenis"),
      ]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const instance = new LenisCtor({ autoRaf: false });
      const onTick = (time: number) => instance.raf(time * 1000);
      instance.on("scroll", ScrollTrigger.update);
      // Safety net: a paused Lenis swallows the wheel. Nothing in widget-kit pauses it, so revive it on the next wheel or touch
      // instead of leaving the page stuck.
      const rescue = () => { if (instance.isStopped) instance.start(); };
      window.addEventListener("wheel", rescue, { capture: true, passive: true });
      window.addEventListener("touchstart", rescue, { capture: true, passive: true });
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
      activeTrigger = ScrollTrigger;
      activeLenis = instance;
      setLenis(instance);
      cleanup = () => {
        window.removeEventListener("wheel", rescue, { capture: true });
        window.removeEventListener("touchstart", rescue, { capture: true });
        gsap.ticker.remove(onTick);
        instance.destroy();
        ScrollTrigger.getAll().forEach(t => t.kill());
        activeLenis = null;
        setLenis(null);
      };
    })();
    return () => { disposed = true; cleanup(); };
  }, [mode]);

  return <RuntimeContext.Provider value={{ mode, lenis }}><div className="kit-runtime" data-widget-runtime={mode}>{children}</div></RuntimeContext.Provider>;
}
