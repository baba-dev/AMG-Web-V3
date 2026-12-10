"use client";
import { useEffect, type RefObject } from "react";

declare global { interface Window { __cpDebug?: { triggers: () => number } } }

/**
 * Scroll choreography for the creatives story: the rail draws with scroll progress and `data-reveal` elements rise in once.
 * Everything is visible by default; this only animates from hidden after GSAP has loaded. It does nothing under reduced motion,
 * and it reverts completely on cleanup or when the preference changes.
 */
export function useStoryMotion(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Looping art runs only while its chapter is on screen (no endless offscreen animation).
    const chapters = el.querySelectorAll<HTMLElement>("[data-chapter]");
    let watcher: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      watcher = new IntersectionObserver(entries => entries.forEach(e => { (e.target as HTMLElement).dataset.inview = String(e.isIntersecting); }), { rootMargin: "80px 0px" });
      chapters.forEach(chapter => watcher?.observe(chapter));
    } else chapters.forEach(chapter => { chapter.dataset.inview = "true"; });
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let count = 0;
    if (new URLSearchParams(location.search).has("cpdebug")) window.__cpDebug = { triggers: () => count };
    let disposed = false;
    let ctx: { revert(): void } | null = null;
    const rail = el.querySelector<HTMLElement>(".cp-rail");
    const setProgress = (value: number) => {
      if (!rail) return;
      rail.style.setProperty("--cp-progress", String(value));
      rail.dataset.progress = value.toFixed(3);
    };
    const stop = () => { ctx?.revert(); ctx = null; count = 0; setProgress(1); };
    const start = async () => {
      if (query.matches || ctx) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed || query.matches || ctx) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const story = el.querySelector<HTMLElement>(".cp-story");
        if (story && rail) {
          setProgress(0);
          ScrollTrigger.create({ trigger: story, start: "top 70%", end: "bottom 70%", onUpdate: self => setProgress(self.progress), onRefresh: self => setProgress(self.progress) });
          count += 1;
        }
        el.querySelectorAll<HTMLElement>("[data-reveal]").forEach(node => {
          gsap.from(node, { opacity: 0, y: 28, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: node, start: "top 90%", once: true } });
          count += 1;
        });
      }, el);
    };
    const onChange = () => { if (query.matches) stop(); else void start(); };
    query.addEventListener("change", onChange);
    void start();
    return () => { watcher?.disconnect(); disposed = true; query.removeEventListener("change", onChange); stop(); };
  }, [root]);
}
