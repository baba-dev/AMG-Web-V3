"use client";
import { useEffect, useRef, type RefObject } from "react";
import { loadGsapWithin } from "./gsap-lazy";

/**
 * Directional entrance of the incoming step: the stage slides and fades in, then its `[data-stagger-item]` children rise in
 * turn. Every run ends by clearing all inline styles, so the resting state is plain CSS. `data-motion` on the root reads
 * `running` only while a run is in flight (CSS hides the stage during that window so there is no flash before GSAP takes over).
 * No looping animation exists anywhere on the page.
 */
export function useStepMotion(root: RefObject<HTMLElement | null>, step: number, direction: 1 | -1, active: boolean) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = root.current;
    if (!el || !active) return;
    let disposed = false;
    let ctx: { revert(): void } | null = null;
    el.dataset.motion = "running";
    loadGsapWithin(900).then((gsap) => {
      if (disposed) return;
      const stage = el.querySelector<HTMLElement>(".bk-stage");
      if (!gsap || !stage) { el.dataset.motion = "idle"; return; }
      const items = stage.querySelectorAll("[data-stagger-item]");
      const title = stage.querySelector("[data-step-heading]");
      ctx = gsap.context(() => {
        const done = () => { gsap.set([stage, title, ...Array.from(items)].filter(Boolean), { clearProps: "all" }); el.dataset.motion = "idle"; };
        gsap.timeline({ onComplete: done })
          .fromTo(stage, { x: direction * 48, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, 0)
          .fromTo(title, { y: 16 }, { y: 0, duration: 0.5, ease: "power3.out" }, 0.05)
          .fromTo(items, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power2.out" }, 0.12);
      }, el);
    });
    return () => { disposed = true; ctx?.revert(); el.dataset.motion = "idle"; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
}
