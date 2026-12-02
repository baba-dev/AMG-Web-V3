"use client";

import { useEffect } from "react";

/** Progressive motion for the homepage SaaS section: staged card reveal and illustrations that sleep offscreen. */
export function AiwaSaasMotion() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>("[data-aiwa-saas]");
    if (!section || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];

    const sleeper = new IntersectionObserver(([entry]) => { section.dataset.running = entry.isIntersecting ? "true" : "false"; });
    sleeper.observe(section);
    cleanups.push(() => sleeper.disconnect());

    if (!reduced) {
      const cards = Array.from(section.querySelectorAll<HTMLElement>(".aiwa-saas__card"));
      section.dataset.motion = "on";
      const reveal = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.in = "true";
          reveal.unobserve(entry.target);
        }
      }, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" });
      cards.forEach((card) => reveal.observe(card));
      cleanups.push(() => { reveal.disconnect(); delete section.dataset.motion; });
    }
    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}
