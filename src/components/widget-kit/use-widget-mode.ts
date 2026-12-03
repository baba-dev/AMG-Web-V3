"use client";
import { useSyncExternalStore } from "react";
import { WIDGET_MOTION_QUERY, WIDGET_WIDE_QUERY, type WidgetMode } from "@/lib/widget-kit";
import { webglAvailable } from "./webgl-support";

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(WIDGET_WIDE_QUERY), window.matchMedia(WIDGET_MOTION_QUERY)];
  queries.forEach(q => q.addEventListener("change", onChange));
  return () => queries.forEach(q => q.removeEventListener("change", onChange));
}
function snapshot(requireWebgl: boolean): WidgetMode {
  const capable = window.matchMedia(WIDGET_WIDE_QUERY).matches && window.matchMedia(WIDGET_MOTION_QUERY).matches;
  return capable && (!requireWebgl || webglAvailable()) ? "fly" : "static";
}
/**
 * SSR and the first client render are always "static"; upgrades after hydration and follows both media queries live.
 * With `requireWebgl`, a browser without WebGL never enters fly mode (so no pin, Lenis or scroll takeover).
 */
export function useWidgetMode(requireWebgl = false): WidgetMode {
  return useSyncExternalStore(subscribe, () => snapshot(requireWebgl), () => "static");
}
