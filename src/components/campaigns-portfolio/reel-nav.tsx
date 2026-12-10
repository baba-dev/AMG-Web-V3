"use client";
import { campaignsPortfolio as content } from "@/lib/campaigns-portfolio";

/** Four jump buttons: real buttons, so keyboard and pointer users can move the reel without scrolling it. */
export function ReelNav({ activeIndex, onJump }: { activeIndex: number; onJump: (index: number) => void }) {
  return (
    <nav className="cr-reelnav" aria-label="Jump to a program">
      {content.programs.map((p, i) => (
        <button key={p.id} type="button" className="cr-reelnav__btn" aria-current={i === activeIndex ? "true" : undefined} onClick={() => onJump(i)} style={{ ["--lane" as string]: p.lane }}>
          <span className="cr-meta">{p.number}</span> {p.label}
        </button>
      ))}
    </nav>
  );
}
