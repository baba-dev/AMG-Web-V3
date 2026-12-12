const dots: ReadonlyArray<readonly [number, number, number]> = [
  [40, 150, 4], [70, 270, 3], [36, 380, 4], [110, 210, 3], [120, 330, 4], [92, 450, 3], [170, 180, 3], [180, 400, 4], [210, 260, 3], [230, 340, 3], [150, 120, 3], [60, 520, 3],
];

/** Original poster of the hero: scattered points, a reticle, a beam and the column of advertising frames. No text; the page supplies it. */
export function StaticPoster() {
  return (
    <svg className="da-poster" viewBox="0 0 640 640" role="img" aria-label="Illustration of an advertising campaign: scattered audience points gather into a targeting ring, pass through a beam and settle into a column of advertising frames" preserveAspectRatio="xMidYMid meet">
      <g className="da-poster__dots">{dots.map(([x, y, r]) => <circle key={x + "-" + y} cx={x} cy={y} r={r} className="ip-fill" />)}</g>
      <g className="da-poster__reticle">
        <circle cx="240" cy="320" r="70" className="ip-ink" />
        <path d="M240 232v-24M240 408v24M152 320h-24M328 320h24" className="ip-ink" />
        <circle cx="240" cy="320" r="8" className="ip-fill" />
      </g>
      <g className="da-poster__beam">
        <path d="M316 316 470 280M316 324 470 360M316 320H470" className="ip-ink" />
        <path d="M316 316 470 280V360L316 324Z" className="ip-soft" />
      </g>
      <g className="da-poster__frames">
        <rect x="480" y="70" width="130" height="80" rx="4" className="ip-ink" />
        <rect x="480" y="170" width="130" height="150" rx="4" className="ip-ink" />
        <rect x="480" y="340" width="64" height="150" rx="4" className="ip-ink" />
        <rect x="554" y="340" width="56" height="150" rx="4" className="ip-ink" />
        <rect x="480" y="170" width="130" height="150" rx="4" className="ip-soft" />
      </g>
    </svg>
  );
}
