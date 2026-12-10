"use client";
import { useCallback, useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import { WIDGET_MOTION_QUERY, WIDGET_WIDE_QUERY } from "@/lib/widget-kit";
import type { CampaignProgress } from "./scene/create-campaign-stage";

export type SceneProps = { host: HTMLElement; progress: RefObject<CampaignProgress>; motion: boolean; onFail: () => void };
export type SceneState = "poster" | "live";

/**
 * Loads the ogl scene only where motion is allowed and WebGL works. Anything else (reduced motion, no WebGL,
 * a lost context, a failed chunk) leaves the SVG poster in place. Progress is written to a ref, never to React state.
 */
export function useScene(cinema: RefObject<HTMLElement | null>) {
  const progress = useRef<CampaignProgress>({ p: 0, active: 0 });
  const [Scene, setScene] = useState<ComponentType<SceneProps> | null>(null);
  const [failed, setFailed] = useState(false);
  const [motion, setMotion] = useState<boolean | null>(null);

  useEffect(() => {
    // The field runs only where the reel can pin (wide, tall, motion allowed); everything else keeps the poster.
    const queries = [matchMedia(WIDGET_WIDE_QUERY), matchMedia(WIDGET_MOTION_QUERY)];
    const sync = () => setMotion(queries.every(q => q.matches));
    sync();
    queries.forEach(q => q.addEventListener("change", sync));
    return () => queries.forEach(q => q.removeEventListener("change", sync));
  }, []);

  useEffect(() => {
    if (!motion || new URLSearchParams(location.search).get("crforce") === "poster") return;
    let cancelled = false;
    import("./hero-scene").then(m => { if (!cancelled) setScene(() => m.default); }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [motion]);

  useEffect(() => {
    const root = cinema.current;
    if (!root) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = root.getBoundingClientRect().top;
      const hero = root.querySelector<HTMLElement>(".cr-hero");
      const span = Math.max((hero?.offsetHeight ?? innerHeight) * 0.9, 1);
      progress.current.p = Math.min(Math.max(-top / span, 0), 1);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, [cinema]);

  const setActive = useCallback((fractionalIndex: number) => { progress.current.active = fractionalIndex; }, []);
  const live = Boolean(Scene && motion && !failed);
  const state: SceneState = live ? "live" : "poster";
  return { progress, setActive, state, Scene: live ? Scene : null, motion, fail: () => setFailed(true) };
}
