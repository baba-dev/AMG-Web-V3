"use client";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";

/** Pauses and resumes the looping motion graphics inside the element with id `targetId` (WCAG 2.2.2: loops longer than five seconds can be stopped). */
export function MotionControl({ targetId }: { targetId: string }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const target = document.getElementById(targetId);
    if (target) target.dataset.motion = paused ? "paused" : "running";
  }, [paused, targetId]);
  return (
    <button type="button" className="da-motion" aria-pressed={paused} aria-controls={targetId} onClick={() => setPaused(p => !p)}>
      {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      <span>{paused ? "Play motion" : "Pause motion"}</span>
    </button>
  );
}
