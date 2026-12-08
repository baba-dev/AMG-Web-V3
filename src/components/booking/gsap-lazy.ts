"use client";

let pending: Promise<typeof import("gsap").gsap | null> | null = null;

/** GSAP loads on first need (a step change or a pass change). If it cannot load, motion is simply skipped. */
export const loadGsap = () => (pending ??= import("gsap").then((m) => m.gsap).catch(() => null));

/** Resolves null instead of waiting on a slow chunk, so a transition never holds content hostage. */
export const loadGsapWithin = (ms: number) =>
  Promise.race([loadGsap(), new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);
