"use client";
import { useEffect, useRef } from "react";
import { readSceneColors } from "@/components/pillar-stage/scene-colors";
import { createWebglStage } from "@/components/pillar-stage/webgl-stage";
import { itSupportStageConfig } from "./scene/build";

/** Mounts the ogl scene, keeps it in step with the theme, and disposes it on unmount. */
export default function ControlRoomScene({ progress, onFail }: { progress: { current: number }; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const room = createWebglStage(node, readSceneColors(node), progress, itSupportStageConfig);
    if (!room) { onFail(); return; }
    // A lost context cannot be restored in-session: hand over to the static layout.
    const canvas = node.querySelector("canvas");
    const lost = (event: Event) => { event.preventDefault(); onFail(); };
    canvas?.addEventListener("webglcontextlost", lost);
    const theme = new MutationObserver(() => room.setColors(readSceneColors(node)));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { canvas?.removeEventListener("webglcontextlost", lost); theme.disconnect(); room.dispose(); };
  }, [progress, onFail]);
  return <div ref={host} className="it-stage__canvas" aria-hidden="true" />;
}
