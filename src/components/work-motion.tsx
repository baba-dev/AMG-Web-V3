"use client";

import { useEffect } from "react";

/**
 * Progressive motion for /work: pointer depth on the hero frame, staged
 * reveals and a ticker that sleeps offscreen. Everything is visible without
 * it; reduced-motion and coarse pointers skip it entirely.
 */
export function WorkMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".work-page, .cd-page, .spec-detail, .saas-page");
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

    // Scroll-scrubbed progress (0 to 1) for statements and the approach rule.
    const scrubs = Array.from(root.querySelectorAll<HTMLElement>("[data-work-scrub]"));
    const bar = root.querySelector<HTMLElement>("[data-work-progress]");
    if (scrubs.length || bar) {
      let ticking = false;
      const update = () => {
        ticking = false;
        const vh = window.innerHeight;
        for (const node of scrubs) {
          const rect = node.getBoundingClientRect();
          const raw = (vh * 0.85 - rect.top) / (vh * 0.45 + rect.height * 0.5);
          node.style.setProperty("--p", Math.min(1, Math.max(0, raw)).toFixed(3));
        }
        if (bar) {
          const max = document.documentElement.scrollHeight - vh;
          bar.style.setProperty("--progress", (max > 0 ? window.scrollY / max : 0).toFixed(4));
        }
      };
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      root.dataset.scrub = "on";
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        delete root.dataset.scrub;
      });
    }

    // Count-up numbers; the final value is already in the markup.
    const counters = Array.from(root.querySelectorAll<HTMLElement>("[data-count-to]"));
    if ("IntersectionObserver" in window && counters.length) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.unobserve(entry.target);
          const el = entry.target as HTMLElement;
          const to = Number(el.dataset.countTo);
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / 1100);
            el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3)))).padStart(2, "0");
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      }, { threshold: 0.6 });
      counters.forEach((node) => io.observe(node));
      cleanups.push(() => io.disconnect());
    }

    // Ticker sleeps when offscreen.
    const sleepers = Array.from(root.querySelectorAll<HTMLElement>("[data-work-ticker], [data-work-pause]"));
    if (sleepers.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) (entry.target as HTMLElement).dataset.running = entry.isIntersecting ? "true" : "false";
      });
      sleepers.forEach((node) => io.observe(node));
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

    // Gallery cards tilt toward the pointer (fine pointers only).
    const list = root.querySelector<HTMLElement>(".work-gallery__list");
    if (list && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
      const move = (event: PointerEvent) => {
        const art = (event.target as HTMLElement).closest<HTMLElement>(".work-gallery__art");
        if (!art || art.closest('[data-view="list"]')) return;
        const rect = art.getBoundingClientRect();
        art.style.setProperty("--ry", (((event.clientX - rect.left) / rect.width - 0.5) * 7).toFixed(2) + "deg");
        art.style.setProperty("--rx", ((0.5 - (event.clientY - rect.top) / rect.height) * 5).toFixed(2) + "deg");
      };
      const leave = (event: PointerEvent) => {
        const art = (event.target as HTMLElement).closest<HTMLElement>(".work-gallery__art");
        art?.style.removeProperty("--rx"); art?.style.removeProperty("--ry");
      };
      list.addEventListener("pointermove", move);
      list.addEventListener("pointerout", leave);
      cleanups.push(() => { list.removeEventListener("pointermove", move); list.removeEventListener("pointerout", leave); });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}
