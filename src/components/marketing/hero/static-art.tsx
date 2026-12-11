import type { ReactNode } from "react";
import { marketingStages } from "@/lib/marketing-hero";

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  listen: (<>
    <circle className="ip-ink" cx="100" cy="70" r="52" /><ellipse className="ip-ink" cx="100" cy="70" rx="22" ry="52" /><path className="ip-ink" d="M48 70h104M58 42h84M58 98h84" />
    <circle className="ip-fill" cx="142" cy="44" r="5" /><circle className="ip-fill" cx="64" cy="92" r="4" />
  </>),
  create: (<>
    <path className="ip-ink" d="M26 96C60 8 92 8 100 70s40 62 74-26" /><path className="ip-ink" d="M26 112C64 36 92 36 100 84s42 44 74-18" opacity=".55" />
    <circle className="ip-fill" cx="100" cy="70" r="6" />
  </>),
  channels: (<>
    {[[34, 40], [78, 24], [122, 40]].map(([x, y]) => <rect key={x} className="ip-ink" x={x} y={y} width="44" height="80" rx="8" />)}
    {[[44, 56], [88, 40], [132, 56]].map(([x, y]) => <path key={x} className="ip-ink" d={"M" + x + " " + y + "h24M" + x + " " + (y + 14) + "h16M" + x + " " + (y + 28) + "h22"} />)}
    <rect className="ip-fill" x="88" y="96" width="24" height="10" rx="3" />
  </>),
  learn: (<>
    <path className="ip-ink" d="M100 70c10 0 16 8 12 16s-18 12-28 4-8-26 8-32 40 0 46 22-8 42-32 46" />
    <path className="ip-ink" d="M100 70c-10 0-16-8-12-16" opacity=".5" /><circle className="ip-fill" cx="100" cy="70" r="5" />
  </>),
};

export function MarketingArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: the opening rings with four stage motifs beneath, in one calm illustration. */
export function MarketingPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of concentric broadcast rings spreading from one point, with four stage motifs: audience, creative form, channels and learning" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(600 210)">
        {[40, 82, 126, 172, 220].map((r, i) => <circle key={r} className="ip-ink" r={r} opacity={0.75 - i * 0.12} />)}
        <circle className="ip-fill" r="9" />
      </g>
      {marketingStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
