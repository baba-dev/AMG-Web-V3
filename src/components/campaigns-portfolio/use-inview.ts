"use client";
import { useEffect, type RefObject } from "react";

/** Marks each panel `data-inview` while it is on screen, so loops can pause offscreen (works for the pinned track and the swipe row alike). */
export function useInView(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => (e.target as HTMLElement).dataset.inview = String(e.isIntersecting)), { threshold: 0.2 });
    el.querySelectorAll(".cr-panel").forEach(panel => io.observe(panel));
    return () => io.disconnect();
  }, [root]);
}
