/** Original SVG poster for the hero: audience points gathering into a beam that fans into four lanes. Also the no-WebGL fallback. */
const LANES = ["#f59abb", "#8fd3ff", "#cb9e6c", "#c3eb6a"] as const;
const dots = Array.from({ length: 36 }, (_, i) => ({ x: 24 + ((i * 53) % 260), y: 40 + ((i * 97) % 320), r: 2 + (i % 3) }));

export function HeroPoster() {
  return (
    <svg className="cr-poster-art" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g className="cr-poster-dots" fill="currentColor" opacity=".55">{dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} />)}</g>
      <path d="M300 200 H470" stroke="currentColor" strokeWidth="6" opacity=".8" />
      {LANES.map((color, i) => <path key={color} d={`M470 200 C 600 200, 640 ${70 + i * 86}, 980 ${70 + i * 86}`} fill="none" stroke={color} strokeWidth={i === 0 ? 10 : 5} strokeLinecap="round" />)}
    </svg>
  );
}
