"use client";
import dynamic from "next/dynamic";

const ControlRoomScene = dynamic(() => import("./control-room"), { ssr: false });

/** Loads the WebGL scene only where the fly-mode stage mounts it. */
export function ControlRoomLoader({ progress, onFail }: { progress: { current: number }; onFail: () => void }) {
  return <ControlRoomScene progress={progress} onFail={onFail} />;
}
