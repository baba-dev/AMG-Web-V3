import type { ProgramId } from "@/lib/campaigns-portfolio";

/** Small original motif per program. Loops are 4s and run only while the panel is in view; reduced motion shows the resting frame. */
export function PanelArt({ id }: { id: ProgramId }) {
  return (
    <svg className="cr-art" data-art={id} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      {id === "marketing" && <g fill="none" stroke="currentColor" strokeWidth="3"><circle className="cr-loop cr-ring" cx="40" cy="40" r="10" /><circle className="cr-loop cr-ring cr-ring--2" cx="40" cy="40" r="10" /><circle cx="40" cy="40" r="6" fill="currentColor" stroke="none" /></g>}
      {id === "digital-advertising" && <g fill="currentColor">{[0, 1, 2, 3].map(i => <rect key={i} className="cr-loop cr-bar" style={{ animationDelay: `${i * 0.25}s` }} x={12 + i * 16} y="14" width="10" height="52" />)}</g>}
      {id === "brand-identity" && <g fill="none" stroke="currentColor" strokeWidth="3"><rect className="cr-loop cr-frame" x="18" y="18" width="44" height="44" /><circle cx="40" cy="40" r="8" fill="currentColor" stroke="none" /></g>}
      {id === "events" && <g fill="currentColor"><path d="M14 68 L40 8 L66 68 Z" opacity=".3" /><circle className="cr-loop cr-dot" cx="40" cy="14" r="5" /><circle className="cr-loop cr-dot cr-dot--2" cx="26" cy="52" r="4" /><circle className="cr-loop cr-dot cr-dot--3" cx="54" cy="52" r="4" /></g>}
    </svg>
  );
}
