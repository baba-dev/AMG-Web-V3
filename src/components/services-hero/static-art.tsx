import type { ReactNode } from "react";
import { servicesStages } from "@/lib/services-hero";

const ring = (cx: number, cy: number, r: number, n: number, off = 0) => Array.from({ length: n }, (_, i) => { const a = off + (i * Math.PI * 2) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const; });

/** Original abstract motifs (200x140) echoing the four 3D shapes. Ink follows the theme; the accent is --spec-accent. */
const motifs: Record<string, ReactNode> = {
  creatives: (<>
    {[0, 1, 2].map(i => <ellipse key={i} className="ip-ink" cx="100" cy="70" rx="64" ry="26" transform={"rotate(" + (i * 60 - 30) + " 100 70)"} opacity={1 - i * 0.18} />)}
    <circle className="ip-fill" cx="100" cy="70" r="5" />
  </>),
  campaigns: (<>
    {[0, 1, 2].map(i => <path key={i} className="ip-ink" d={"M100 70" + Array.from({ length: 28 }, (_, j) => { const t = j / 27, a = t * 6.9 + (i * Math.PI * 2) / 3, r = 6 + t * 56; return "L" + (100 + r * Math.cos(a)).toFixed(1) + " " + (70 + r * 0.8 * Math.sin(a)).toFixed(1); }).join("")} />)}
    <circle className="ip-fill" cx="100" cy="70" r="5" />
  </>),
  development: (<>
    {[0, 1, 2, 3].map(i => <path key={"h" + i} className="ip-ink" d={"M" + (40 + i * 6) + " " + (28 + i * 22) + "H" + (128 + i * 6)} />)}
    {[0, 1, 2, 3].map(i => <path key={"v" + i} className="ip-ink" d={"M" + (40 + i * 29) + " 28L" + (58 + i * 29) + " 94"} opacity="0.7" />)}
    <circle className="ip-fill" cx="100" cy="72" r="5" />
  </>),
  group: (<>
    {ring(100, 70, 52, 12).map(([x, y], i) => <path key={i} className="ip-ink" d={"M100 70L" + x.toFixed(1) + " " + y.toFixed(1)} />)}
    {ring(100, 70, 52, 12).map(([x, y], i) => <circle key={i} className="ip-ink" cx={x} cy={y} r="5" />)}
    <circle className="ip-fill" cx="100" cy="70" r="8" />
  </>),
};

export function ServicesArt({ id }: { id: string }) {
  return <svg className="ip" viewBox="0 0 200 140" aria-hidden="true" focusable="false">{motifs[id]}</svg>;
}

/** Static poster: twelve linked nodes with the four stage motifs beneath. */
export function ServicesPoster() {
  const pts = ring(600, 215, 120, 12, -Math.PI / 2);
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of twelve linked nodes, one for each specialism, with four stage motifs: interlocking rings, a spiral, a lattice and a hub" preserveAspectRatio="xMidYMid meet">
      <g>
        {pts.map(([x, y], i) => { const [x2, y2] = pts[(i + 2) % 12]; return <path key={i} className="ip-ink" d={"M" + x.toFixed(1) + " " + y.toFixed(1) + "L" + x2.toFixed(1) + " " + y2.toFixed(1)} opacity="0.55" />; })}
        {pts.map(([x, y], i) => <circle key={i} className={i % 3 === 0 ? "ip-fill" : "ip-ink"} cx={x} cy={y} r="9" />)}
      </g>
      {servicesStages.map((stage, i) => (
        <g key={stage.id} transform={"translate(" + (160 + i * 250) + " 380)"}>{motifs[stage.id]}</g>
      ))}
    </svg>
  );
}
