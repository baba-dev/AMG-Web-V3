"use client";
import { useCallback, useState } from "react";
import dynamic from "next/dynamic";

const DevStackField = dynamic(() => import("./dev-stack-field").catch(() => ({ default: () => null })), { ssr: false });

/**
 * Backdrop for the Development hero. Server-renders a quiet CSS dot grid so the hero is complete without JavaScript or
 * WebGL; the ogl stack mounts over it and the grid steps aside once the first frame is drawn.
 */
export function DevStackLoader() {
  const [state, setState] = useState<"idle" | "ready" | "failed">("idle");
  const onReady = useCallback(() => setState("ready"), []);
  const onFail = useCallback(() => setState("failed"), []);
  return (
    <div className="tech-hero__stack" data-field={state} aria-hidden="true">
      {state !== "failed" && <DevStackField onReady={onReady} onFail={onFail} />}
    </div>
  );
}
