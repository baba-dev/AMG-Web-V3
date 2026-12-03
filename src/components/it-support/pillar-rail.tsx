"use client";
import { useStage } from "@/components/widget-kit/pinned-stage";
import { pillars } from "@/lib/it-support";

/** Five real buttons that scroll the stage to a pillar (keyboard and pointer alike). */
export function PillarRail() {
  const stage = useStage();
  return (
    <ol className="it-rail" aria-label="Service pillars">
      {pillars.map((pillar, i) => (
        <li key={pillar.id} data-layer-index={i}>
          <button type="button" className="it-rail__btn" data-layer-jump={i} onClick={() => stage.jumpToLayer(i)}>
            <span className="it-rail__num">{String(i + 1).padStart(2, "0")}</span>
            <span className="it-rail__label" data-pillar-label>{pillar.label}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
