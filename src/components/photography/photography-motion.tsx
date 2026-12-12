"use client";
import { useEffect } from "react";

/**
 * Progressive motion for the photography page. Content is fully visible in the markup; this only arms the hidden
 * "before" state (`data-motion="on"`) once it can also deliver the reveal, so no-JS and reduced-motion readers see everything.
 * - [data-ph-reveal] / [data-ph-split]: fade-up and masked word rise, once, when entering view.
 * - [data-ph-scrub]: writes --p (0..1) for the scroll-filled statement.
 * - [data-ph-rule]: writes --p for rules that draw down the process.
 * - [data-ph-drift]: gentle parallax on art, written as --y.
 */
export function PhotographyMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".ph-page");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanups: Array<() => void> = [];

    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-ph-reveal], [data-ph-split]"));
    if ("IntersectionObserver" in window && targets.length) {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.revealed = "true";
          io.unobserve(entry.target);
        }
      }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
      // Anything already past the fold on arrival (anchor links, reloads) must not wait for an intersection that has gone by.
      targets.forEach(node => { if (node.getBoundingClientRect().bottom < 0) node.dataset.revealed = "true"; else io.observe(node); });
      root.dataset.motion = "on";
      cleanups.push(() => { io.disconnect(); delete root.dataset.motion; });
    }

    const scrubs = Array.from(root.querySelectorAll<HTMLElement>("[data-ph-scrub]"));
    const rules = Array.from(root.querySelectorAll<HTMLElement>("[data-ph-rule]"));
    const drifts = Array.from(root.querySelectorAll<HTMLElement>("[data-ph-drift]"));
    if (scrubs.length || rules.length || drifts.length) {
      let ticking = false;
      const clamp = (n: number) => Math.min(1, Math.max(0, n));
      const update = () => {
        ticking = false;
        const vh = window.innerHeight;
        for (const node of scrubs) {
          const rect = node.getBoundingClientRect();
          node.style.setProperty("--p", clamp((vh * 0.85 - rect.top) / (vh * 0.45 + rect.height * 0.5)).toFixed(3));
        }
        for (const node of rules) {
          const rect = node.getBoundingClientRect();
          node.style.setProperty("--p", clamp((vh * 0.7 - rect.top) / Math.max(rect.height, 1)).toFixed(3));
        }
        for (const node of drifts) {
          const rect = node.getBoundingClientRect();
          if (rect.bottom < -200 || rect.top > vh + 200) continue;
          node.style.setProperty("--y", ((rect.top + rect.height / 2 - vh / 2) / vh).toFixed(3));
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
    return () => cleanups.forEach(fn => fn());
  }, []);
  return null;
}
