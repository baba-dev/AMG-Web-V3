"use client";
import { useStage } from "@/components/widget-kit/pinned-stage";
import type { PillarCopy } from "@/lib/pillar-stage";

/** Five real buttons that scroll the stage to a pillar (keyboard and pointer alike). */
export function PillarRail({ pillars }: { pillars: readonly PillarCopy[] }) {
  const stage = useStage();
  return (
    <ol className="ps-rail" aria-label="Service pillars">
      {pillars.map((pillar, i) => (
        <li key={pillar.id} data-layer-index={i}>
          <button type="button" className="ps-rail__btn" data-layer-jump={i} onClick={() => stage.jumpToLayer(i)}>
            <span className="ps-rail__num">{String(i + 1).padStart(2, "0")}</span>
            <span className="ps-rail__label" data-pillar-label>{pillar.label}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
