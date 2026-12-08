"use client";
import { useEffect, useRef, type RefObject } from "react";
import { loadGsapWithin } from "./gsap-lazy";

const setMotion = (node: HTMLElement, value: "running" | "idle") => { node.dataset.motion = value; };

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
    const run: { disposed: boolean; ctx: { revert(): void } | null } = { disposed: false, ctx: null };
    setMotion(el, "running");
    loadGsapWithin(900).then((gsap) => {
      if (run.disposed) return;
      const stage = el.querySelector<HTMLElement>(".bk-stage");
      if (!gsap || !stage) { setMotion(el, "idle"); return; }
      const items = stage.querySelectorAll("[data-stagger-item]");
      const title = stage.querySelector("[data-step-heading]");
      run.ctx = gsap.context(() => {
        const done = () => { gsap.set([stage, title, ...Array.from(items)].filter(Boolean), { clearProps: "all" }); setMotion(el, "idle"); };
        gsap.timeline({ onComplete: done })
          .fromTo(stage, { x: direction * 48, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "power3.out" }, 0)
          .fromTo(title, { y: 16 }, { y: 0, duration: 0.5, ease: "power3.out" }, 0.05)
          .fromTo(items, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power2.out" }, 0.12);
      }, el);
    });
    return () => { run.disposed = true; run.ctx?.revert(); setMotion(el, "idle"); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
}
