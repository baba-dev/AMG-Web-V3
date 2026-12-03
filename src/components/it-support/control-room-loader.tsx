"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";

/** Rendered when the scene chunk cannot be loaded (stale deploy, offline): hands over to the static layout. */
function SceneUnavailable({ onFail }: { progress: { current: number }; onFail: () => void }) {
  useEffect(() => { onFail(); }, [onFail]);
  return null;
}
const ControlRoomScene = dynamic(() => import("./control-room").catch(() => ({ default: SceneUnavailable })), { ssr: false });

/** Loads the WebGL scene only where the fly-mode stage mounts it. */
export function ControlRoomLoader({ progress, onFail }: { progress: { current: number }; onFail: () => void }) {
  return <ControlRoomScene progress={progress} onFail={onFail} />;
}
