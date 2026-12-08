import { nodeLayout } from "@/lib/testimonials";
import { bridgePairs, clusterPairs } from "./scene/layout";

/** Original poster of the hero: the twelve-node constellation, linked within and between sector clusters. No text; the page supplies it. */
export function StaticPoster() {
  const at = (i: number): [number, number] => [320 + nodeLayout[i].position[0] * 80, 320 - nodeLayout[i].position[1] * 80];
  return (
    <svg className="tm-poster" viewBox="0 0 640 640" role="img" aria-label="Illustration of twelve connected points grouped into four clusters, one point for each customer testimonial" preserveAspectRatio="xMidYMid meet">
      <g className="tm-poster__links">
        {bridgePairs().map(([a, b]) => <path key={"b" + a + "-" + b} d={"M" + at(a).join(" ") + "L" + at(b).join(" ")} className="tm-poster__bridge" />)}
        {clusterPairs().map(([a, b]) => <path key={"c" + a + "-" + b} d={"M" + at(a).join(" ") + "L" + at(b).join(" ")} className="tm-poster__link" />)}
      </g>
      {nodeLayout.map((n, i) => (
        <g key={n.id} data-node={n.id} data-sector={n.sector}>
          <circle cx={at(i)[0]} cy={at(i)[1]} r="22" className="tm-poster__halo" />
          <circle cx={at(i)[0]} cy={at(i)[1]} r="7" className="ip-fill" />
        </g>
      ))}
    </svg>
  );
}
