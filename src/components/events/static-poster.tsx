import { eventPillars } from "@/lib/events";
import { eventMotifs } from "./pillar-art";

const xs = [130, 365, 600, 835, 1070];
const ys = [300, 190, 300, 190, 300];

/** Original poster of the whole venue: five zones joined by a run-of-show ribbon, light beams above and a crowd arc below. */
export function StaticPoster() {
  return (
    <svg className="ps-poster" viewBox="0 0 1200 520" role="img" aria-label="Illustration of a venue made of light with five connected zones: planning, branded experiences, esports, production and coverage" preserveAspectRatio="xMidYMid meet">
      {[160, 400, 640, 880].map(x => <path key={x} className="ip-halo" d={"M" + x + " 0l-90 260h180z"} />)}
      <path className="ip-ink ip-backbone" d="M130 300C245 300 250 190 365 190S485 300 600 300 720 190 835 190 955 300 1070 300" />
      {Array.from({ length: 34 }, (_, i) => <circle key={i} className="ip-soft" cx={60 + i * 33} cy={440 + Math.sin(i * 0.5) * 18} r="5" />)}
      {eventPillars.map((pillar, i) => (
        <g key={pillar.id} transform={"translate(" + (xs[i] - 100) + " " + (ys[i] - 70) + ")"}>
          <circle className="ip-halo" cx="100" cy="70" r="92" />
          {eventMotifs[pillar.id]}
        </g>
      ))}
    </svg>
  );
}
