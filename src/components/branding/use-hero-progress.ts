"use client";
import { useEffect, useRef, type RefObject } from "react";
import { clamp01 } from "@/lib/widget-kit";

/** 0 at the top of the page, rising to 1 across the hero's sticky travel (its height beyond one screen). The returned object is stable; the render loop reads `.current` each frame. */
export function useHeroProgress(target: RefObject<HTMLElement | null>, enabled: boolean): { current: number } {
  const progress = useRef(0);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = target.current;
      if (!el) return;
      // The hero sticks below the sticky site header; its travel is how far it is taller than the room left under the header.
      const header = document.querySelector("[data-inner-header]")?.getBoundingClientRect().height ?? 84;
      progress.current = clamp01((header - el.getBoundingClientRect().top) / Math.max(el.offsetHeight - (window.innerHeight - header), 1));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, [target, enabled, progress]);
  return progress;
}
