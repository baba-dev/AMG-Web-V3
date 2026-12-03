import { pillars } from "@/lib/it-support";
import { pillarMotifs } from "./pillar-art";

const xs = [130, 365, 600, 835, 1070];
const ys = [300, 190, 300, 190, 300];

/** Original poster of the whole network: five clusters joined by a backbone. */
export function StaticPoster() {
  return (
    <svg className="it-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of five connected service clusters: cloud, email, applications, review and monitoring" preserveAspectRatio="xMidYMid meet">
      <path className="ip-ink ip-backbone" d="M130 300C245 300 250 190 365 190S485 300 600 300 720 190 835 190 955 300 1070 300" />
      {pillars.map((pillar, i) => (
        <g key={pillar.id} transform={"translate(" + (xs[i] - 100) + " " + (ys[i] - 70) + ")"}>
          <circle className="ip-halo" cx="100" cy="70" r="92" />
          {pillarMotifs[pillar.id]}
        </g>
      ))}
    </svg>
  );
}
