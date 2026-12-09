"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { WIDGET_MOTION_QUERY, WIDGET_WIDE_QUERY } from "@/lib/widget-kit";
import { campaignsPortfolio } from "@/lib/campaigns-portfolio";

export type ReelMode = "row" | "pinned";
const COUNT = campaignsPortfolio.programs.length;

type ReelDebug = { mode(): ReelMode; triggers(): number; progress(): number };
declare global { interface Window { __crReel?: ReelDebug } }

/**
 * Vertical scroll drives the track sideways, but only at WIDGET_WIDE_QUERY with motion allowed. Everywhere else
 * the reel stays a native swipe row. Progress goes to the DOM (`--reel-p`, `data-active`) and to the scene, never through React per tick.
 */
export function useReel(root: RefObject<HTMLElement | null>, onActive: (fractionalIndex: number) => void) {
  const [mode, setMode] = useState<ReelMode>("row");
  const [activeIndex, setActiveIndex] = useState(0);
  const jumpRef = useRef<(index: number) => void>(() => {});
  const jumpTo = useCallback((index: number) => jumpRef.current(index), []);

  useEffect(() => {
    const queries = [matchMedia(WIDGET_WIDE_QUERY), matchMedia(WIDGET_MOTION_QUERY)];
    const sync = () => setMode(queries.every(q => q.matches) ? "pinned" : "row");
    sync();
    queries.forEach(q => q.addEventListener("change", sync));
    return () => queries.forEach(q => q.removeEventListener("change", sync));
  }, []);

  useEffect(() => {
    const el = root.current;
    const viewport = el?.querySelector<HTMLElement>(".cr-viewport");
    const track = el?.querySelector<HTMLElement>(".cr-track");
    if (!el || !viewport || !track) return;
    const panels = Array.from(track.querySelectorAll<HTMLElement>(".cr-panel"));
    const debugOn = new URLSearchParams(location.search).has("crdebug");
    let lastIndex = -1;
    const write = (p: number) => {
      const fractional = p * (COUNT - 1);
      onActive(fractional);
      el.style.setProperty("--reel-p", p.toFixed(4));
      const index = Math.round(fractional);
      if (index === lastIndex) return;
      lastIndex = index;
      setActiveIndex(index);
      panels.forEach((panel, i) => panel.toggleAttribute("data-active", i === index));
    };
    write(0);
    let cleanup = () => {};
    let disposed = false;

    if (mode === "row") {
      const onScroll = () => {
        const max = viewport.scrollWidth - viewport.clientWidth;
        write(max > 0 ? viewport.scrollLeft / max : 0);
      };
      viewport.addEventListener("scroll", onScroll, { passive: true });
      jumpRef.current = index => panels[index]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      cleanup = () => viewport.removeEventListener("scroll", onScroll);
    } else {
      (async () => {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const headerH = () => document.querySelector("[data-inner-header]")?.getBoundingClientRect().height ?? 84;
        const travel = () => Math.max(track.scrollWidth - viewport.clientWidth, 1);
        const ctx = gsap.context(() => {
          const tween = gsap.to(track, { x: () => -travel(), ease: "none" });
          const trigger = ScrollTrigger.create({
            trigger: el.querySelector(".cr-reel"), start: () => "top top+=" + headerH(), end: () => "+=" + travel(),
            pin: true, scrub: 0.5, animation: tween, invalidateOnRefresh: true,
            onRefresh: () => el.style.setProperty("--cr-header", headerH() + "px"),
            onUpdate: self => write(self.progress),
          });
          const scrollToProgress = (p: number) => window.scrollTo({ top: trigger.start + Math.min(Math.max(p, 0), 1) * (trigger.end - trigger.start) });
          jumpRef.current = index => scrollToProgress(index / (COUNT - 1));
          // Keyboard: a focused link in a panel that is off screen brings its panel into view.
          const onFocus = (event: FocusEvent) => {
            const panel = (event.target as HTMLElement).closest<HTMLElement>(".cr-panel");
            if (!panel) return;
            const rect = panel.getBoundingClientRect();
            if (rect.left >= 0 && rect.right <= innerWidth) return;
            const gutter = parseFloat(getComputedStyle(track).paddingLeft) || 0;
            scrollToProgress((Math.min(panel.offsetLeft - gutter, travel())) / travel());
          };
          track.addEventListener("focusin", onFocus);
          cleanup = () => track.removeEventListener("focusin", onFocus);
        }, el);
        if (debugOn) window.__crReel = { mode: () => "pinned", triggers: () => ScrollTrigger.getAll().length, progress: () => parseFloat(el.style.getPropertyValue("--reel-p") || "0") };
        const base = cleanup;
        cleanup = () => { base(); ctx.revert(); };
      })();
    }
    if (debugOn && mode === "row") window.__crReel = { mode: () => "row", triggers: () => 0, progress: () => parseFloat(el.style.getPropertyValue("--reel-p") || "0") };
    return () => { disposed = true; cleanup(); jumpRef.current = () => {}; panels.forEach(panel => panel.removeAttribute("data-active")); el.style.removeProperty("--reel-p"); };
  }, [mode, root, onActive]);

  return { mode, activeIndex, jumpTo };
}
