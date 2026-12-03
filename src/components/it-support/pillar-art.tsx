import type { ReactNode } from "react";
import type { PillarId } from "@/lib/it-support";

/**
 * Original conceptual motifs (200x140 space), one per pillar, echoing the 3D clusters. Abstract shapes only:
 * no numbers, no badges. Ink follows the theme; the accent is the page's --spec-accent.
 */
export const pillarMotifs: Readonly<Record<PillarId, ReactNode>> = {
  cloud: (
    <>
      {[100, 76, 52, 28].map(y => <rect key={y} className="ip-ink" x="40" y={y} width="120" height="18" rx="3" />)}
      {[100, 76, 52, 28].map(y => <circle key={y} className="ip-fill" cx="54" cy={y + 9} r="3.5" />)}
      <path className="ip-ink" d="M100 14v-8M92 10l8-6 8 6" />
    </>
  ),
  email: (
    <>
      <rect className="ip-ink" x="40" y="40" width="120" height="80" rx="6" />
      <path className="ip-ink" d="M40 46l60 44 60-44" />
      <rect className="ip-fill" x="150" y="22" width="30" height="20" rx="3" />
      <rect className="ip-soft" x="14" y="26" width="26" height="16" rx="3" />
    </>
  ),
  apps: (
    <>
      {[0, 1, 2].flatMap(c => [0, 1].map(r => (
        <rect key={c + "-" + r} className={c === 1 && r === 0 ? "ip-fill" : "ip-soft"} x={40 + c * 42} y={30 + r * 42} width="34" height="34" rx="4" />
      )))}
      <path className="ip-ink" d="M100 124v-18M92 112l8-8 8 8" />
    </>
  ),
  review: (
    <>
      <circle className="ip-ink" cx="100" cy="70" r="50" />
      <path className="ip-ink" d="M100 70L140 40" />
      {[[70, 50], [128, 84], [84, 100], [112, 48]].map(([x, y]) => <circle key={x + "," + y} className="ip-fill" cx={x} cy={y} r="5" />)}
      <path className="ip-ink" d="M70 50l14 50M84 100l44-16" />
    </>
  ),
  monitor: (
    <>
      {[0, 1, 2].flatMap(c => [0, 1].map(r => (
        <rect key={c + "-" + r} className="ip-soft" x={24 + c * 56} y={22 + r * 56} width="48" height="40" rx="4" />
      )))}
      <rect className="ip-ink" x="56" y="44" width="88" height="52" rx="5" />
      <circle className="ip-fill" cx="72" cy="58" r="4" />
      <path className="ip-ink" d="M72 80h56" />
    </>
  ),
};

export function PillarArt({ id }: { id: PillarId }) {
  return <svg className="ip" viewBox="0 0 200 140" focusable="false" aria-hidden="true" preserveAspectRatio="xMidYMid meet">{pillarMotifs[id]}</svg>;
}
