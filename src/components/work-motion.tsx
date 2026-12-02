"use client";

import { useEffect } from "react";

/**
 * Progressive motion for /work: pointer depth on the hero frame, staged
 * reveals and a ticker that sleeps offscreen. Everything is visible without
 * it; reduced-motion and coarse pointers skip it entirely.
 */
export function WorkMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".work-page");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups: Array<() => void> = [];

    // Staged reveals.
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-work-reveal]"));
    if ("IntersectionObserver" in window && targets.length) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = "true";
          io.unobserve(entry.target);
        }
      }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
      targets.forEach((node) => io.observe(node));
      root.dataset.motion = "on";
      cleanups.push(() => { io.disconnect(); delete root.dataset.motion; });
    }

    // Ticker sleeps when offscreen.
    const ticker = root.querySelector<HTMLElement>("[data-work-ticker]");
    if (ticker && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(([entry]) => {
        ticker.dataset.running = entry.isIntersecting ? "true" : "false";
      });
      io.observe(ticker);
      cleanups.push(() => io.disconnect());
    }

    // Pointer depth on the hero (fine pointers only).
    const hero = root.querySelector<HTMLElement>("[data-work-hero]");
    if (hero && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
      let frame = 0;
      let x = 0, y = 0;
      const apply = () => {
        frame = 0;
        hero.style.setProperty("--wx", x.toFixed(3));
        hero.style.setProperty("--wy", y.toFixed(3));
      };
      const move = (event: PointerEvent) => {
        const rect = hero.getBoundingClientRect();
        x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        if (!frame) frame = requestAnimationFrame(apply);
      };
      const leave = () => { x = 0; y = 0; if (!frame) frame = requestAnimationFrame(apply); };
      hero.addEventListener("pointermove", move);
      hero.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        hero.removeEventListener("pointermove", move);
        hero.removeEventListener("pointerleave", leave);
        if (frame) cancelAnimationFrame(frame);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}
