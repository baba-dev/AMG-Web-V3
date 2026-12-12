"use client";
import { useEffect, useRef } from "react";
import { readSceneColors } from "@/components/pillar-stage/scene-colors";
import type { SceneProps } from "@/components/pillar-stage/scene-loader";
import { createWebglStage } from "@/components/pillar-stage/webgl-stage";
import { digitalAdvertisingStageConfig } from "./scene/build";

/** Mounts the "Reach, aimed." scene, follows the theme, and disposes on unmount. */
export default function ReachScene({ progress, onFail }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const stage = createWebglStage(node, readSceneColors(node), progress, digitalAdvertisingStageConfig);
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
