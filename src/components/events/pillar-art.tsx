import type { ReactNode } from "react";
import type { EventPillarId } from "@/lib/events";

/**
 * Original conceptual motifs (200x140 space), one per pillar, echoing the 3D zones. Abstract shapes only: no text, numbers,
 * scores, logos or badges. Ink follows the theme; the accent is the page's --spec-accent.
 */
export const eventMotifs: Readonly<Record<EventPillarId, ReactNode>> = {
  plan: (
    <>
      <rect className="ip-ink" x="24" y="20" width="152" height="100" rx="4" />
      <path className="ip-ink" d="M24 60h152M80 20v100M130 20v50" />
      <path className="ip-ink" d="M110 120a30 30 0 0 1 60-0" />
      {[[50, 40], [104, 90], [150, 44]].map(([x, y]) => <circle key={x + "," + y} className="ip-fill" cx={x} cy={y} r="5" />)}
    </>
  ),
  brand: (
    <>
      {[0, 1, 2].map(i => <path key={i} className="ip-ink" d={"M" + (34 + i * 44) + " 118V70a" + (22 - i * 4) + " " + (22 - i * 4) + " 0 0 1 " + (44 - i * 8) + " 0v48"} />)}
      <path className="ip-soft" d="M24 118h152v8H24z" />
      <circle className="ip-fill" cx="100" cy="46" r="8" />
    </>
  ),
  esports: (
    <>
      {[0, 1, 2, 3, 4].map(i => <rect key={i} className="ip-ink" x={22 + i * 32} y={26 + Math.abs(2 - i) * 8} width="26" height="30" rx="3" />)}
      <rect className="ip-fill" x="78" y="70" width="44" height="14" rx="3" />
      <path className="ip-ink" d="M28 110a72 24 0 0 1 144 0" />
      {[44, 72, 100, 128, 156].map(x => <circle key={x} className="ip-soft" cx={x} cy={118} r="4" />)}
    </>
  ),
  production: (
    <>
      <path className="ip-ink" d="M20 28h160M20 40h160M20 28v12M60 28v12M100 28v12M140 28v12M180 28v12" />
      {[40, 100, 160].map(x => <path key={x} className="ip-soft" d={"M" + x + " 44l-22 70h44z"} />)}
      {[40, 100, 160].map(x => <circle key={x} className="ip-fill" cx={x} cy={44} r="5" />)}
    </>
  ),
  coverage: (
    <>
      <path className="ip-ink" d="M34 52V30h22M144 30h22v22M166 92v22h-22M56 114H34V92" />
      <circle className="ip-ink" cx="100" cy="72" r="26" />
      <path className="ip-ink" d="M100 46l22 13v26l-22 13-22-13V59z" />
      <circle className="ip-fill" cx="100" cy="72" r="7" />
    </>
  ),
};

export function PillarArt({ id }: { id: EventPillarId }) {
  return <svg className="ip" viewBox="0 0 200 140" focusable="false" aria-hidden="true" preserveAspectRatio="xMidYMid meet">{eventMotifs[id]}</svg>;
}
