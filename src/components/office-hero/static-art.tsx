import type { ReactNode } from "react";
import { officeStages } from "@/lib/office-hero";

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  coast: (<>
    <path className="ip-ink" d="M10 52C50 30 80 76 120 52S170 40 190 50" />
    {[0, 1, 2].map(i => <path key={i} className="ip-ink" opacity={0.8 - i * 0.2} d={"M10 " + (72 + i * 18) + "C50 " + (58 + i * 18) + " 80 " + (92 + i * 18) + " 120 " + (72 + i * 18) + "S170 " + (64 + i * 18) + " 190 " + (72 + i * 18)} />)}
    <circle className="ip-fill" cx="120" cy="52" r="5" />
  </>),
  streets: (<>
    {[0, 1, 2, 3].map(i => <path key={"h" + i} className="ip-ink" d={"M" + (30 + i * 4) + " " + (28 + i * 26) + "H" + (170 + i * 4)} />)}
    {[0, 1, 2, 3, 4].map(i => <path key={"v" + i} className="ip-ink" opacity="0.7" d={"M" + (44 + i * 30) + " 20V120"} />)}
    <circle className="ip-fill" cx="104" cy="68" r="7" />
  </>),
  time: (<>
    {Array.from({ length: 21 }, (_, i) => <path key={i} className="ip-ink" d={"M" + (20 + i * 8) + " 110V" + (110 - (i === 13 ? 70 : i % 5 === 0 ? 38 : 20))} />)}
    <circle className="ip-fill" cx="124" cy="36" r="5" />
  </>),
  hello: (<>
    {[0, 1, 2, 3].map(i => <circle key={i} className="ip-ink" cx="100" cy="70" r={14 + i * 16} opacity={1 - i * 0.2} />)}
    <circle className="ip-fill" cx="100" cy="70" r="7" />
  </>),
};

export function OfficeArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: a map pin over the coastline, with the four stage motifs beneath. */
export function OfficePoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of a map pin above the Muscat coastline, with four stage motifs: the sea, a street grid, a time ruler and spreading ripples" preserveAspectRatio="xMidYMid meet">
      <g>
        <circle className="ip-ink" cx="600" cy="150" r="64" />
        <circle className="ip-fill" cx="600" cy="150" r="20" />
        <path className="ip-ink" d="M560 200L600 290L640 200" />
        {[0, 1, 2].map(i => <path key={i} className="ip-ink" opacity={0.7 - i * 0.18} d={"M200 " + (300 + i * 16) + "C400 " + (270 + i * 16) + " 500 " + (330 + i * 16) + " 700 " + (300 + i * 16) + "S1000 " + (280 + i * 16) + " 1000 " + (300 + i * 16)} />)}
      </g>
      {officeStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 350)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
