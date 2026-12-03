import { pillars } from "@/lib/it-support";

/** One overlay per pillar, stacked in the same corner; the stage marks the current one with `data-active`. */
export function PillarOverlays() {
  return (
    <>
      {pillars.map((pillar, i) => (
        <div key={pillar.id} className="it-overlay" data-layer-index={i}>
          <span className="it-overlay__kicker">{pillar.kicker}</span>
          <h2 className="it-overlay__hook">{pillar.hook}</h2>
          <p className="it-overlay__line">{pillar.line}</p>
        </div>
      ))}
    </>
  );
}
