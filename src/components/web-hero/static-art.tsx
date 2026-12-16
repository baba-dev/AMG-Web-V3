import type { ReactNode } from "react";
import { webStages } from "@/lib/web-hero";

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  shape: (<>
    <path className="ip-ink" d="M100 24V48M100 48H44M100 48H156M44 48V70M156 48V70M100 48V70" />
    {[100].map(x => <circle key={x} className="ip-fill" cx={x} cy="22" r="7" />)}
    {[44, 100, 156].map(x => <circle key={x} className="ip-ink" cx={x} cy="76" r="7" />)}
    {[22, 66, 134, 178].map(x => <path key={x} className="ip-ink" d={"M" + x + " 76V106"} opacity="0.6" />)}
  </>),
  build: (<>
    <rect className="ip-ink" x="14" y="26" width="104" height="66" rx="3" />
    <rect className="ip-ink" x="22" y="40" width="48" height="16" />
    <rect className="ip-ink" x="22" y="62" width="48" height="22" opacity="0.6" />
    <rect className="ip-ink" x="128" y="42" width="34" height="50" rx="3" />
    <rect className="ip-fill" x="176" y="56" width="14" height="36" rx="3" />
  </>),
  sell: (<>
    <circle className="ip-ink" cx="100" cy="70" r="46" />
    <ellipse className="ip-ink" cx="100" cy="70" rx="20" ry="46" />
    <path className="ip-ink" d="M54 70H146M62 46H138M62 94H138" opacity="0.7" />
    <circle className="ip-fill" cx="100" cy="70" r="5" />
  </>),
  care: (<>
    <path className="ip-ink" d="M36 104A58 58 0 1 1 164 104" />
    {Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.85 + i * 0.1625); return <path key={i} className="ip-ink" d={"M" + (100 + Math.cos(a) * 52).toFixed(1) + " " + (96 - Math.sin(a) * 52).toFixed(1) + "L" + (100 + Math.cos(a) * 62).toFixed(1) + " " + (96 - Math.sin(a) * 62).toFixed(1)} />; })}
    <path className="ip-fill" d="M100 96L132 56L136 60Z" />
    <circle className="ip-ink" cx="100" cy="96" r="7" />
  </>),
};

export function WebArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: stacked browser windows with four stage motifs beneath. */
export function WebPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of three stacked browser windows, with four stage motifs: a sitemap, device layouts, a globe and a gauge" preserveAspectRatio="xMidYMid meet">
      {[2, 1, 0].map(k => (
        <g key={k} transform={"translate(" + (430 + k * 26) + " " + (60 - k * 18) + ")"}>
          <rect className="ip-ink" width="300" height="190" rx="4" opacity={1 - k * 0.22} />
          <path className="ip-ink" d="M0 32H300" opacity={1 - k * 0.22} />
          {[0, 1, 2].map(d => <circle key={d} className={d === 0 && k === 0 ? "ip-fill" : "ip-ink"} cx={20 + d * 18} cy="16" r="5" />)}
        </g>
      ))}
      {webStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
