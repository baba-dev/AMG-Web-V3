"use client";
import { useCallback, useState } from "react";
import dynamic from "next/dynamic";

const IntroField = dynamic(() => import("./intro-field").catch(() => ({ default: () => null })), { ssr: false });

/**
 * Backdrop for the Book a Meeting header. Server-renders a quiet CSS ruler so the header is complete without JavaScript or
 * WebGL; the ogl field mounts over it and the ruler steps aside once the first frame is drawn.
 */
export function IntroFieldLoader() {
  const [state, setState] = useState<"idle" | "ready" | "failed">("idle");
  const onReady = useCallback(() => setState("ready"), []);
  const onFail = useCallback(() => setState("failed"), []);
  return (
    <div className="bk-intro__field" data-field={state} aria-hidden="true">
      {state !== "failed" && <IntroField onReady={onReady} onFail={onFail} />}
    </div>
  );
}
