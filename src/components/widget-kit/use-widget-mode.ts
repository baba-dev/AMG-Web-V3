"use client";
import { useSyncExternalStore } from "react";
import { WIDGET_MOTION_QUERY, WIDGET_WIDE_QUERY, type WidgetMode } from "@/lib/widget-kit";

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(WIDGET_WIDE_QUERY), window.matchMedia(WIDGET_MOTION_QUERY)];
  queries.forEach(q => q.addEventListener("change", onChange));
  return () => queries.forEach(q => q.removeEventListener("change", onChange));
}
function snapshot(): WidgetMode {
  return window.matchMedia(WIDGET_WIDE_QUERY).matches && window.matchMedia(WIDGET_MOTION_QUERY).matches ? "fly" : "static";
}
/** SSR and the first client render are always "static"; upgrades after hydration and follows both media queries live. */
export function useWidgetMode(): WidgetMode {
  return useSyncExternalStore(subscribe, snapshot, () => "static");
}
