"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import type { ScrollTrigger as ScrollTriggerInstance } from "gsap/ScrollTrigger";
import { activeIndexAt, phaseAt, progressForIndex, type StageWindow } from "@/lib/widget-kit";
import { useScrollRuntime, widgetDebug } from "./scroll-runtime";
import "./widget-kit.css";

type StageValue = { jumpToLayer: (index: number) => void };
const StageContext = createContext<StageValue>({ jumpToLayer: () => {} });
/** Lets controls inside a PinnedStage scroll it to a layer (keyboard and pointer alike). */
export function useStage() { return useContext(StageContext); }

/**
 * Pins its content while the page scrolls `scrollLength`, and writes progress to the DOM:
 * `--stage-p` (0..1), `data-phase` and `data-active-layer`, and `data-active` on `[data-layer-index]` descendants.
 * Everything else is CSS, so scrolling never causes a React render.
 */
export function PinnedStage({ id, label, scrollLength, window: stageWindow, layerCount, onProgress, debugPrimary = true, children }: {
  id: string; label: string; scrollLength: string; window: StageWindow; layerCount: number; onProgress?: (p: number) => void;
  /** With `?widgetdebug`, a page's main stage answers `__widgetDebug.stage()`; a secondary one is reachable only via `stages[id]`. */
  debugPrimary?: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { mode, lenis, pinReady } = useScrollRuntime();
  const triggerRef = useRef<ScrollTriggerInstance | null>(null);
  const onProgressRef = useRef(onProgress);
  useEffect(() => { onProgressRef.current = onProgress; }, [onProgress]);
  const jumpToLayer = useCallback((index: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const y = trigger.start + progressForIndex(index, layerCount, stageWindow.dissectEnd, stageWindow.expandEnd) * (trigger.end - trigger.start);
    // Pin spacers are added after Lenis first measured the page, so its scroll limit can still be too small and would stop a
    // long jump short of its layer. Re-measure just before moving.
    if (lenis) { lenis.resize(); lenis.scrollTo(y, { duration: 0.9 }); }
    else window.scrollTo({ top: y });
  }, [lenis, layerCount, stageWindow]);
  const value = useMemo(() => ({ jumpToLayer }), [jumpToLayer]);

  useEffect(() => {
    if (mode !== "fly" || !lenis || !ref.current) return;
    let disposed = false;
    let kill = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const el = ref.current;
      const planes = Array.from(el.querySelectorAll<HTMLElement>("[data-layer-index]"));
      const headerH = () => document.querySelector("[data-inner-header]")?.getBoundingClientRect().height ?? 84;
      let lastIndex = -2;
      const write = (p: number) => {
        el.style.setProperty("--stage-p", p.toFixed(4));
        onProgressRef.current?.(p);
        const phase = phaseAt(p, stageWindow);
        if (el.dataset.phase !== phase) el.dataset.phase = phase;
        const index = activeIndexAt(p, layerCount, stageWindow.dissectEnd, stageWindow.expandEnd);
        if (index === lastIndex) return;
        lastIndex = index;
        el.dataset.activeLayer = String(index);
        planes.forEach(node => {
          const active = Number(node.dataset.layerIndex) === index;
          node.toggleAttribute("data-active", active);
          const chip = node.querySelector("[data-layer-jump]");
          if (chip && active) chip.setAttribute("aria-current", "true");
          else chip?.removeAttribute("aria-current");
        });
      };
      const trigger = ScrollTrigger.create({
        trigger: el, start: () => "top top+=" + headerH(), end: "+=" + scrollLength, pin: true, invalidateOnRefresh: true,
        onRefresh: self => { el.style.setProperty("--stage-h", window.innerHeight - headerH() + "px"); write(self.progress); },
        onUpdate: self => write(self.progress),
        // Pins must be measured top to bottom. Stages mount asynchronously, so rank them by document order, not by creation order.
        refreshPriority: -Array.from(document.querySelectorAll("[data-widget-stage]")).indexOf(el),
      });
      ScrollTrigger.sort();
      if (ScrollTrigger.getAll().length > 1) ScrollTrigger.refresh();
      triggerRef.current = trigger;
      pinReady(); // the pin spacer now exists, so the reader's place can be re-anchored
      const debug = widgetDebug();
      if (debug) {
        const range = () => ({ start: trigger.start, end: trigger.end });
        (debug.stages ??= {})[id] = range;
        if (debugPrimary) debug.stage = range;
      }
      kill = () => { triggerRef.current = null; trigger.kill(true); };
    })();
    return () => { disposed = true; kill(); };
  }, [mode, lenis, pinReady, scrollLength, stageWindow, layerCount, id, debugPrimary]);

  const vars = { "--w0": stageWindow.wholeEnd, "--w1": stageWindow.dissectEnd, "--w2": stageWindow.expandEnd, "--stage-p": 0 } as CSSProperties;
  return (
    <div ref={ref} id={id} className="kit-stage" role="group" aria-label={label} data-widget-stage="" data-phase="whole" data-active-layer="-1" style={vars}>
      <StageContext.Provider value={value}>{children}</StageContext.Provider>
    </div>
  );
}
