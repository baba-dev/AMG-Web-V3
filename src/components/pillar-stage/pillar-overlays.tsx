import type { PillarCopy } from "@/lib/pillar-stage";
import { ShopOffer } from "./shop-offer";

/** One overlay per pillar, stacked in the same corner; the stage marks the current one with `data-active`. */
export function PillarOverlays({ pillars }: { pillars: readonly PillarCopy[] }) {
  return (
    <>
      {pillars.map((pillar, i) => (
        <div key={pillar.id} className="ps-overlay" data-layer-index={i}>
          <span className="ps-overlay__kicker">{pillar.kicker}</span>
          <h2 className="ps-overlay__hook">{pillar.hook}</h2>
          <p className="ps-overlay__line">{pillar.line}</p>
          <ShopOffer shopId={pillar.shopId} />
        </div>
      ))}
    </>
  );
}
