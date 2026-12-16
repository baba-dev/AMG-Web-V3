"use client";
import { useEffect, useRef } from "react";
import { readSceneColors } from "@/components/pillar-stage/scene-colors";
import { createWebglStage } from "@/components/pillar-stage/webgl-stage";
import { webStageConfig } from "./build";

/** Mounts the Wireframe scene, follows the theme, and disposes on unmount. */
export default function WireframeScene({ progress, onFail }: { progress: { current: number }; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const stage = createWebglStage(node, readSceneColors(node), progress, webStageConfig);
    if (!stage) { onFail(); return; }
    const canvas = node.querySelector("canvas");
    const lost = (event: Event) => { event.preventDefault(); onFail(); };
    canvas?.addEventListener("webglcontextlost", lost);
    const theme = new MutationObserver(() => stage.setColors(readSceneColors(node)));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { canvas?.removeEventListener("webglcontextlost", lost); theme.disconnect(); stage.dispose(); };
  }, [progress, onFail]);
  return <div ref={host} className="ps-stage__canvas" aria-hidden="true" />;
}
