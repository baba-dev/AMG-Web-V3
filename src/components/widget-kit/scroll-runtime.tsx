"use client";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type Lenis from "lenis";
import { remapScroll, WIDGET_MOTION_QUERY, WIDGET_WIDE_QUERY, type Box, type WidgetMode } from "@/lib/widget-kit";
import { useWidgetMode } from "./use-widget-mode";
import { webglAvailable } from "./webgl-support";

type RuntimeValue = { mode: WidgetMode; lenis: Lenis | null; pinReady: () => void; release: () => void; webglMissing: boolean };
const RuntimeContext = createContext<RuntimeValue>({ mode: "static", lenis: null, pinReady: () => {}, release: () => {}, webglMissing: false });
export function useScrollRuntime() { return useContext(RuntimeContext); }

/** Test hook, present only with `?widgetdebug` in the URL. */
export type WidgetDebug = {
  triggers?: () => number; lenis?: () => boolean; stopLenis?: () => void;
  stage?: () => { start: number; end: number };
  stages?: Record<string, () => { start: number; end: number }>;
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
export function ScrollRuntime({ children, requireWebgl = false }: { children: ReactNode; requireWebgl?: boolean }) {
  const mode = useWidgetMode(requireWebgl);
  const webglMissing = useSyncExternalStore(() => () => {}, () => requireWebgl && !webglAvailable(), () => false);
  const [lenis, setLenis] = useState<Lenis | null>(null);

  // Static and pinned layouts differ in height by thousands of pixels, so the reader's place is re-anchored to the
  // widget's section (`[data-scroll-anchor]`) whenever the mode changes, and restored across a reload.
  const anchor = useRef<Box | null>(null);
  const modeRef = useRef<WidgetMode>(mode);
  const pending = useRef<{ y: number; from: Box | null } | null>(null);
  const savedY = useRef<number | null>(null);
  const pinned = useRef(false);
  const pinsReady = useRef(0);
  const released = useRef(false);
  const restorationRef = useRef<ScrollRestoration | null>(null);
  const measure = useCallback((): Box | null => {
    const el = document.querySelector("[data-scroll-anchor]");
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: rect.height };
  }, []);
  // Native scrollTo, not Lenis: Lenis clamps to the page height it last measured, which does not yet include the new pin
  // spacer; it re-syncs from the resulting scroll event.
  const scrollTo = useCallback((y: number) => { window.scrollTo(0, Math.max(0, y)); }, []);
  const reanchor = useCallback((y: number, from: Box | null) => {
    const next = measure();
    if (from && next) scrollTo(remapScroll(y, from, next));
    anchor.current = measure();
  }, [measure, scrollTo]);
  const pinReady = useCallback(() => {
    const wait = pending.current;
    if (!wait) return;
    // A page can pin more than one stage: re-anchor only once the last pin spacer exists, or the reader lands against a half-built page.
    if (++pinsReady.current < document.querySelectorAll("[data-widget-stage]").length) return;
    pending.current = null;
    const saved = savedY.current;
    savedY.current = null;
    const firstPin = !pinned.current;
    pinned.current = true;
    const target = firstPin && location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (saved !== null) { scrollTo(saved); anchor.current = measure(); }
    else if (target) { target.scrollIntoView(); anchor.current = measure(); } // the browser scrolled to the hash in an intermediate layout
    else reanchor(wait.y, wait.from);
  }, [measure, reanchor, scrollTo]);

  useLayoutEffect(() => {
    anchor.current = measure();
    const key = "widget-kit-scroll:" + location.pathname;
    try {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const saved = sessionStorage.getItem(key);
      if (saved !== null && nav && (nav.type === "reload" || nav.type === "back_forward")) savedY.current = Number(saved);
    } catch { /* storage unavailable: fall back to anchoring only */ }
    let frame = 0;
    const current = (): WidgetMode => (matchMedia(WIDGET_WIDE_QUERY).matches && matchMedia(WIDGET_MOTION_QUERY).matches && (!requireWebgl || webglAvailable()) ? "fly" : "static");
    // The browser restores scroll against the short static layout after load and would overwrite ours, so when the
    // pinned layout is about to be used the runtime restores the reader's place itself.
    const restoration = history.scrollRestoration;
    restorationRef.current = restoration;
    if (current() === "fly") history.scrollRestoration = "manual";
    const record = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // Never measure mid-swap: the last measurement taken in the old layout is the one the swap needs.
        if (current() === modeRef.current) anchor.current = measure();
      });
    };
    const save = () => {
      try { if (modeRef.current === "fly" && !released.current) sessionStorage.setItem(key, String(window.scrollY)); else sessionStorage.removeItem(key); } catch { /* ignore */ }
    };
    window.addEventListener("scroll", record, { passive: true });
    window.addEventListener("resize", record, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      history.scrollRestoration = restoration;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", record);
      window.removeEventListener("resize", record);
      window.removeEventListener("pagehide", save);
    };
  }, [measure, requireWebgl]);

  // The pinned layout was abandoned (scene failed): give scroll restoration back to the browser and stop saving fly positions.
  const release = useCallback(() => {
    released.current = true;
    pending.current = null;
    savedY.current = null;
    if (restorationRef.current) history.scrollRestoration = restorationRef.current;
    try { sessionStorage.removeItem("widget-kit-scroll:" + location.pathname); } catch { /* ignore */ }
  }, []);

  useLayoutEffect(() => {
    if (released.current || modeRef.current === mode) return;
    modeRef.current = mode;
    const from = anchor.current;
    const y = window.scrollY;
    if (mode === "fly") { pending.current = { y, from }; pinsReady.current = 0; }
    else { pending.current = null; reanchor(y, from); }
  }, [mode, reanchor]);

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

  const value = useMemo(() => ({ mode, lenis, pinReady, release, webglMissing }), [mode, lenis, pinReady, release, webglMissing]);
  return <RuntimeContext.Provider value={value}><div className="kit-runtime" data-widget-runtime={mode}>{children}</div></RuntimeContext.Provider>;
}
