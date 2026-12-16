import type { ReactNode } from "react";
import { digitalAdvertisingStages } from "@/lib/digital-advertising";

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  aim: (<>
    <circle className="ip-ink" cx="100" cy="70" r="52" /><circle className="ip-ink" cx="100" cy="70" r="32" /><circle className="ip-ink" cx="100" cy="70" r="14" />
    <path className="ip-ink" d="M100 8v26M100 106v26M28 70h26M146 70h26" /><circle className="ip-fill" cx="100" cy="70" r="5" />
  </>),
  shape: (<>
    <rect className="ip-ink" x="22" y="14" width="156" height="34" rx="4" /><rect className="ip-ink" x="22" y="58" width="76" height="70" rx="4" /><rect className="ip-ink" x="108" y="58" width="70" height="70" rx="4" />
    <path className="ip-ink" d="M34 32h60M34 78h40M34 90h52M120 78h34M120 90h44" /><rect className="ip-fill" x="34" y="104" width="30" height="10" rx="3" />
  </>),
  place: (<>
    <path className="ip-ink" d="M20 14 160 66M20 126 160 74M20 70H160" /><circle className="ip-ink" cx="166" cy="70" r="14" /><circle className="ip-fill" cx="166" cy="70" r="5" />
    {[[30, 50], [44, 82], [58, 60], [72, 76], [88, 68]].map(([x, y]) => <circle key={x} className="ip-fill" cx={x} cy={y} r="3" />)}
  </>),
  learn: (<>
    {[[24, 38], [58, 56], [92, 74], [126, 92], [160, 110]].map(([x, h]) => <rect key={x} className="ip-ink" x={x - 12} y={128 - h} width="24" height={h} rx="3" />)}
    <path className="ip-ink" d="M14 132h172" /><circle className="ip-fill" cx="160" cy="14" r="6" />
  </>),
};

export function DigitalAdvertisingArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: the target with its audience around it and four stage motifs beneath, in one calm illustration. */
export function DigitalAdvertisingPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of a target of concentric rings with audience points around it, and four stage motifs: aim, formats, placement and learning" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(600 210)">
        {[40, 82, 126, 172, 220].map((r, i) => <circle key={r} className="ip-ink" r={r} opacity={0.75 - i * 0.12} />)}
        <path className="ip-ink" d="M0-232v70M0 162v70M-232 0h70M162 0h70" />
        <circle className="ip-fill" r="9" />
      </g>
      {digitalAdvertisingStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
