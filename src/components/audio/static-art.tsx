import type { ReactNode } from "react";
import { audioStages } from "@/lib/audio";

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  voice: (<>
    <path className="ip-ink" d="M14 70h172" />
    {[8, 20, 34, 52, 40, 24, 46, 30, 14, 6].map((h, i) => <rect key={i} className={i === 3 ? "ip-fill" : "ip-ink"} x={20 + i * 17} y={70 - h} width="8" height={h * 2} rx="3" />)}
  </>),
  stories: (<>
    <rect className="ip-ink" x="14" y="14" width="86" height="28" rx="4" /><rect className="ip-ink" x="108" y="14" width="78" height="28" rx="4" />
    <rect className="ip-ink" x="34" y="56" width="104" height="28" rx="4" /><rect className="ip-fill" x="14" y="98" width="62" height="28" rx="4" /><rect className="ip-ink" x="84" y="98" width="102" height="28" rx="4" />
  </>),
  sound: (<>
    <circle className="ip-fill" cx="100" cy="70" r="6" />
    {[22, 40, 58].map((r, i) => <circle key={r} className="ip-ink" cx="100" cy="70" r={r} opacity={0.9 - i * 0.25} strokeDasharray="30 12" />)}
  </>),
  identity: (<>
    {[26, 54, 92, 112, 78, 48, 22].map((h, i) => <rect key={i} className={i === 3 ? "ip-fill" : "ip-ink"} x={18 + i * 24} y={128 - h} width="16" height={h} rx="3" />)}
    <path className="ip-ink" d="M10 132h180" />
  </>),
};

export function AudioArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: sound rippling from a source and four stage motifs beneath, in one calm illustration. */
export function AudioPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of sound rippling outward from a source, with four stage motifs: voice, stories, sound and identity" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(600 210)">
        {[40, 82, 126, 172, 220].map((r, i) => <circle key={r} className="ip-ink" r={r} opacity={0.75 - i * 0.12} strokeDasharray={i ? "60 26" : undefined} />)}
        <circle className="ip-fill" r="9" />
      </g>
      {audioStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
