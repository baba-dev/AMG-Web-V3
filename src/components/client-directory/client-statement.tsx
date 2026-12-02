import { clients, industries } from "@/lib/client-directory";
import { ScrubStatement } from "@/components/work-manifesto";
import { WorkTicker } from "@/components/work-ticker";

/** Client-name ticker under the hero. */
export function ClientTicker() {
  const names = clients.filter((_, i) => i % 3 === 0).map((c) => c.name.toUpperCase()).slice(0, 9);
  return <WorkTicker words={names}/>;
}

/** Scroll-scrubbed statement; every number comes from the registry. */
export function ClientStatement() {
  return (
    <ScrubStatement id="cd-statement-title" ink="design" gutterClass="cd-gutter" eyebrowClass="cd-label"
      eyebrow="GOOD COMPANY"
      lead="Every brand here brought a different ambition. We brought the same appetite for work" emphasis="worth noticing."
      stats={[
        { to: clients.length, label: "BRANDS IN THE ARCHIVE" },
        { to: industries.length, label: "INDUSTRIES" },
        { text: "MUSCAT & BEYOND", label: "WHERE THE WORK COMES FROM" },
      ]}/>
  );
}
