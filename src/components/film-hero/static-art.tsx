import type { ReactNode } from "react";
import { filmStages } from "@/lib/film-hero";

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  storyboard: (<>
    {[0, 1, 2].map(i => <rect key={i} className="ip-ink" x={22 + i * 54} y="30" width="46" height="26" rx="2" />)}
    {[0, 1, 2].map(i => <rect key={i} className="ip-ink" x={22 + i * 54} y="68" width="46" height="26" rx="2" opacity="0.6" />)}
    <rect className="ip-fill" x="22" y="30" width="14" height="5" rx="1.5" />
  </>),
  shoot: (<>
    <path className="ip-ink" d="M30 40L172 14M30 40L172 70M30 40L172 42" />
    <ellipse className="ip-ink" cx="172" cy="42" rx="14" ry="30" />
    <circle className="ip-fill" cx="30" cy="40" r="7" />
  </>),
  motion: (<>
    <path className="ip-ink" d="M20 90C50 20 80 20 100 70s50 40 80-30" />
    <path className="ip-ink" d="M20 104C56 60 90 60 112 96s44 20 68-12" opacity="0.55" />
    <rect className="ip-fill" x="96" y="66" width="8" height="8" transform="rotate(45 100 70)" />
  </>),
  cut: (<>
    {[[22, 90], [50, 120], [30, 70], [64, 110]].map(([x, w], i) => <rect key={i} className="ip-ink" x={x} y={26 + i * 22} width={w} height="14" rx="2" />)}
    <path className="ip-fill" d="M118 14h3v112h-3z" />
  </>),
};

export function FilmArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: the opening reel with four stage motifs beneath. */
export function FilmPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of a film reel, with four stage motifs: a storyboard grid, a light cone, keyframe curves and an editing timeline" preserveAspectRatio="xMidYMid meet">
      <g transform="translate(500 120)">
        <circle className="ip-ink" cx="100" cy="70" r="68" />
        <circle className="ip-ink" cx="100" cy="70" r="14" />
        {[0, 1, 2, 3, 4, 5].map(i => { const a = (i * Math.PI) / 3; return <circle key={i} className="ip-ink" cx={100 + Math.cos(a) * 40} cy={70 + Math.sin(a) * 40} r="13" opacity="0.8" />; })}
        <circle className="ip-fill" cx="100" cy="70" r="6" />
      </g>
      {filmStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
