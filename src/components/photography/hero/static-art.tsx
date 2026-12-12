import type { ReactNode } from "react";
import { photographyStages } from "@/lib/photography";

/** Original abstract motifs (200x140), one per stage of a shoot. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  plan: (<>
    <rect className="ip-ink" x="30" y="22" width="140" height="96" rx="4" />
    <path className="ip-ink" d="M77 22v96M123 22v96M30 54h140M30 86h140" opacity=".45" />
    <path className="ip-ink" d="M18 40V14h26M182 40V14h-26M18 100v26h26M182 100v26h-26" />
    <rect className="ip-fill" x="92" y="62" width="16" height="16" rx="2" />
  </>),
  light: (<>
    <circle className="ip-fill" cx="100" cy="70" r="14" />
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2, r0 = 26, r1 = i % 2 ? 44 : 58; return <path key={i} className="ip-ink" d={`M${100 + Math.cos(a) * r0} ${70 + Math.sin(a) * r0 * 0.9}L${100 + Math.cos(a) * r1} ${70 + Math.sin(a) * r1 * 0.9}`} />; })}
  </>),
  capture: (<>
    <circle className="ip-ink" cx="100" cy="70" r="54" />
    {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + 0.18, b = a + 1.12; return <path key={i} className="ip-ink" d={`M${100 + Math.cos(a) * 20} ${70 + Math.sin(a) * 20}L${100 + Math.cos(b) * 52} ${70 + Math.sin(b) * 52}`} />; })}
    <circle className="ip-fill" cx="100" cy="70" r="5" />
  </>),
  finish: (<>
    {[0, 1, 2].flatMap(row => [0, 1, 2].map(col => {
      const x = 22 + col * 54, y = 18 + row * 38, pick = (row * 3 + col) % 4 === 1;
      return <g key={row * 3 + col}><rect className={pick ? "ip-ink" : "ip-ink"} x={x} y={y} width="48" height="32" rx="3" opacity={pick ? 1 : 0.5} />{pick && <rect className="ip-fill" x={x + 6} y={y + 6} width="36" height="20" rx="2" />}</g>;
    }))}
  </>),
};

export function PhotographyArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: a viewfinder in a field of focus rings, with the four stage motifs beneath. */
export function PhotographyPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of a camera viewfinder with corner brackets and a focus square, set inside concentric focus rings, above four stage motifs: frame, light, aperture and contact sheet" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(600 200)">
        {[44, 88, 132, 176, 220].map((r, i) => <circle key={r} className="ip-ink" r={r} opacity={0.7 - i * 0.12} />)}
        <rect className="ip-ink" x="-150" y="-100" width="300" height="200" rx="4" />
        <path className="ip-ink" d="M-50 -100v200M50 -100v200M-150 -33h300M-150 33h300" opacity=".4" />
        <path className="ip-ink" d="M-176 -126h-30v30M176 -126h30v30M-176 126h-30v-30M176 126h30v-30" />
        <rect className="ip-fill" x="-14" y="-14" width="28" height="28" rx="3" />
      </g>
      {photographyStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
