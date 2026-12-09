"use client";
import { useCallback, useState } from "react";
import dynamic from "next/dynamic";

const HeroField = dynamic(() => import("./hero-field").catch(() => ({ default: () => null })), { ssr: false });

/**
 * Backdrop for the Development portfolio hero. Server-renders a quiet CSS lattice so the hero is complete without
 * JavaScript or WebGL; the ogl circuit field mounts over it and the lattice steps aside once the first frame is drawn.
 */
export function HeroFieldLoader() {
  const [state, setState] = useState<"idle" | "ready" | "failed">("idle");
  const onReady = useCallback(() => setState("ready"), []);
  const onFail = useCallback(() => setState("failed"), []);
  return (
    <div className="tech-hero__field" data-field={state} aria-hidden="true">
      {state !== "failed" && <HeroField onReady={onReady} onFail={onFail} />}
    </div>
  );
}
