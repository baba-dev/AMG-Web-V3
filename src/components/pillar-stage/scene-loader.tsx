"use client";
import { useEffect, type ComponentType } from "react";
import dynamic from "next/dynamic";

export type SceneProps = { progress: { current: number }; onFail: () => void };

/** Rendered when a scene chunk cannot be loaded (stale deploy, offline): hands over to the static layout. */
function SceneUnavailable({ onFail }: SceneProps) {
  useEffect(() => { onFail(); }, [onFail]);
  return null;
}

/** Wraps a page's scene import so it loads only where the fly-mode stage mounts it, and a failed load falls back instead of crashing. */
export function createSceneLoader(importer: () => Promise<{ default: ComponentType<SceneProps> }>): ComponentType<SceneProps> {
  return dynamic(() => importer().catch(() => ({ default: SceneUnavailable })), { ssr: false });
}
