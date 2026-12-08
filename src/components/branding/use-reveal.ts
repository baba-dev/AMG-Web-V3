"use client";
import { useEffect, type RefObject } from "react";

/**
 * Fly mode only: elements marked `data-reveal` fade and rise into place once, as they enter the viewport.
 * Everywhere else (static layout, reduced motion, before GSAP loads, after cleanup) they simply sit at their resting state.
 */
export function useReveal(root: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!active || !el) return;
    let disposed = false;
    let ctx: { revert(): void } | null = null;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        el.querySelectorAll<HTMLElement>("[data-reveal]").forEach(node => {
          gsap.from(node, { opacity: 0, y: 28, duration: 0.8, delay: Number(node.dataset.revealDelay ?? 0), ease: "power2.out", scrollTrigger: { trigger: node, start: "top 90%", once: true } });
        });
      }, el);
    })();
    return () => { disposed = true; ctx?.revert(); };
  }, [root, active]);
}
