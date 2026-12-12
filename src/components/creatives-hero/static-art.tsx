import type { ReactNode } from "react";
import { creativesStages } from "@/lib/creatives-hero";

const hex = (r: number, rot = 0) => Array.from({ length: 6 }, (_, i) => { const a = rot + (i * Math.PI) / 3; return (100 + r * Math.cos(a)).toFixed(1) + " " + (70 + r * Math.sin(a)).toFixed(1); }).join("L") ;

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  idea: (<>
    <path className="ip-ink" d="M24 96C40 20 70 20 84 72s34 40 46-12-4-52-26-30 8 70 40 52 22-30 30-16" />
    <circle className="ip-fill" cx="160" cy="42" r="6" />
  </>),
  frame: (<>
    {[0, 1, 2].map(i => <rect key={i} className="ip-ink" x={30 + i * 14} y={22 + i * 12} width={120 - i * 14} height={68 - i * 8} rx="3" opacity={1 - i * 0.25} />)}
    <rect className="ip-fill" x="30" y="22" width="18" height="6" rx="2" />
  </>),
  motion: (<>
    <path className="ip-ink" d="M24 48c40-22 100-22 152 0M24 92c40-22 100-22 152 0" />
    {[44, 76, 108, 140].map(x => <path key={x} className="ip-ink" d={"M" + x + " " + (50 - 2) + "v44"} />)}
    <circle className="ip-fill" cx="100" cy="70" r="6" />
  </>),
  finish: (<>
    {[48, 36, 24, 12].map((r, i) => <circle key={r} className="ip-ink" cx="100" cy="70" r={r} opacity={1 - i * 0.18} />)}
    <circle className="ip-fill" cx="100" cy="70" r="5" />
  </>),
};

export function CreativesArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: the opening iris with four stage motifs beneath. */
export function CreativesPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of a camera iris of hexagonal rings, with four stage motifs: a sketch, stacked frames, a film strip and a lens" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(500 120)">
        {[30, 56, 82, 108, 134, 160].map((r, i) => <path key={r} className="ip-ink" d={"M" + hex(r, i * 0.11) + "Z"} opacity={0.8 - i * 0.1} />)}
        <circle className="ip-fill" cx="100" cy="70" r="9" />
      </g>
      {creativesStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
