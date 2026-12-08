"use client";
import { useEffect, useRef, type RefObject } from "react";
import { loadGsap } from "./gsap-lazy";

type Values = { agent: string; day?: string; time?: string; guest?: string };

/**
 * The pass reacts to choices: a changed field rises into place, a new agent re-stamps the card, and on a fine pointer the card
 * tilts a few degrees toward the cursor (pure CSS custom properties, eased by a CSS transition) and settles back on leave.
 */
export function usePassMotion(ref: RefObject<HTMLElement | null>, values: Values, active: boolean) {
  const prev = useRef<Values | null>(null);
  const { agent, day, time, guest } = values;

  useEffect(() => {
    const before = prev.current;
    const current: Values = { agent, day, time, guest };
    prev.current = current;
    const root = ref.current;
    if (!before || !root || !active) return;
    const changed = (["agent", "day", "time", "guest"] as const).filter((k) => before[k] !== current[k]);
    if (!changed.length) return;
    loadGsap().then((gsap) => {
      if (!gsap) return;
      changed.forEach((k) => {
        const node = root.querySelector<HTMLElement>(`[data-pass-field="${k}"]`);
        if (node) gsap.fromTo(node, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out", clearProps: "transform,opacity" });
      });
      if (changed.includes("agent")) {
        const stamp = root.querySelector<HTMLElement>(".bk-pass__stamp");
        if (stamp) gsap.fromTo(stamp, { rotation: -18, scale: 1.25 }, { rotation: -6, scale: 1, duration: 0.5, ease: "back.out(2)", clearProps: "transform" });
      }
    });
  }, [ref, agent, day, time, guest, active]);

  useEffect(() => {
    const root = ref.current;
    const card = root?.querySelector<HTMLElement>(".bk-pass__card");
    if (!root || !card || !active || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--bk-ry", (x * 12).toFixed(2) + "deg");
      card.style.setProperty("--bk-rx", (-y * 12).toFixed(2) + "deg");
    };
    const leave = () => { card.style.removeProperty("--bk-ry"); card.style.removeProperty("--bk-rx"); };
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => { root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave); leave(); };
  }, [ref, active]);
}
