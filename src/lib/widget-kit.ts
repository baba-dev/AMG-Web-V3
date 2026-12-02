/** Shared progress math and mode queries for scroll-driven specialism widgets (see docs/superpowers/specs/2026-12-02-specialism-widget-kit-marketing-design.md). */
export type WidgetMode = "fly" | "static";
export const WIDGET_WIDE_QUERY = "(min-width:900px) and (min-height:700px)";
export const WIDGET_MOTION_QUERY = "(prefers-reduced-motion: no-preference)";

export type StagePhase = "whole" | "dissect" | "expand" | "reassemble";
export type StageWindow = Readonly<{ wholeEnd: number; dissectEnd: number; expandEnd: number }>;

export function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

/** Progress 0..1 of `p` within [from, to]; 0 when the range is empty. */
export function segment(p: number, from: number, to: number): number {
  return to > from ? clamp01((p - from) / (to - from)) : 0;
}

export function phaseAt(p: number, w: StageWindow): StagePhase {
  const v = clamp01(p);
  if (v < w.wholeEnd) return "whole";
  if (v < w.dissectEnd) return "dissect";
  if (v < w.expandEnd) return "expand";
  return "reassemble";
}

/** Index of the slice of [from, to) that `p` falls in, or -1 outside it. */
export function activeIndexAt(p: number, count: number, from: number, to: number): number {
  if (Number.isNaN(p) || count < 1 || to <= from || p < from || p >= to) return -1;
  return Math.min(count - 1, Math.floor(((p - from) / (to - from)) * count));
}

export type Box = Readonly<{ top: number; height: number }>;

/**
 * Where the reader should be after a section changes size (static <-> pinned): above it nothing moves,
 * inside it keeps the same fraction of the section, below it keeps the same distance past its bottom.
 */
export function remapScroll(y: number, from: Box, to: Box): number {
  const fromBottom = from.top + from.height;
  if (y <= from.top) return y + (to.top - from.top);
  if (y >= fromBottom) return y + (to.top + to.height) - fromBottom;
  return to.top + ((y - from.top) / from.height) * to.height;
}

/** Progress at the centre of slice `index` of [from, to). */
export function progressForIndex(index: number, count: number, from: number, to: number): number {
  const i = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
  return from + ((i + 0.5) / Math.max(count, 1)) * (to - from);
}
