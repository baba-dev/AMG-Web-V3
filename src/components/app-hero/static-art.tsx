import type { ReactNode } from "react";
import { appStages } from "@/lib/app-hero";

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  task: (<>
    {[[24, 30], [84, 30], [144, 30], [54, 84], [114, 84]].map(([x, y], i) => <rect key={i} className="ip-ink" x={x} y={y} width="36" height="22" rx="4" opacity={i === 0 ? 1 : 0.8} />)}
    <path className="ip-ink" d="M60 41H84M120 41H144M162 52L132 84M102 52L72 84M90 95H114" opacity="0.7" />
    <circle className="ip-fill" cx="42" cy="41" r="5" />
  </>),
  prototype: (<>
    {[0, 1, 2].map(i => <rect key={i} className="ip-ink" x={22 + i * 56} y={22} width="40" height="92" rx="6" opacity={0.55 + i * 0.22} />)}
    <rect className="ip-ink" x="30" y="36" width="24" height="10" rx="2" opacity="0.6" />
    <rect className="ip-ink" x="86" y="36" width="24" height="10" rx="2" /><rect className="ip-ink" x="86" y="52" width="24" height="10" rx="2" />
    <circle className="ip-fill" cx="162" cy="98" r="6" />
  </>),
  connect: (<>
    {[0, 1, 2].map(i => <ellipse key={i} className="ip-ink" cx="46" cy={50 + i * 20} rx="26" ry="8" opacity={1 - i * 0.2} />)}
    <rect className="ip-ink" x="130" y="22" width="40" height="92" rx="6" />
    <path className="ip-ink" d="M72 70C92 40 108 100 130 70" />
    <circle className="ip-fill" cx="100" cy="68" r="5" />
  </>),
  device: (<>
    {[0, 1, 2].map(r => [0, 1, 2, 3].map(c => <rect key={r + "-" + c} className={r === 1 && c === 1 ? "ip-fill" : "ip-ink"} x={32 + c * 38} y={40 + r * 28} width="26" height="20" rx="5" />))}
    <path className="ip-ink" d="M100 8V28M90 20L100 30L110 20" />
  </>),
};

export function AppArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: a handset with floating cards, and four stage motifs beneath. */
export function AppPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of a handset with floating interface cards, with four stage motifs: a task flow, prototype screens, a data link and an app grid" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(560 40)">
        <rect className="ip-ink" width="82" height="170" rx="14" />
        <path className="ip-ink" d="M28 12H54M28 158H54" opacity="0.7" />
        <rect className="ip-ink" x="12" y="30" width="58" height="40" rx="4" opacity="0.8" />
        <rect className="ip-fill" x="12" y="82" width="26" height="8" rx="2" />
        <rect className="ip-ink" x="-62" y="40" width="56" height="34" rx="4" opacity="0.6" />
        <rect className="ip-ink" x="96" y="96" width="60" height="36" rx="4" opacity="0.6" />
      </g>
      {appStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
