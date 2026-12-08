/** Original poster of the hero: the assembled mark (a ring cut by a diagonal) inside the 3x3 module grid. No text; the page supplies it. */
export function StaticPoster() {
  const cells = [0, 1, 2].flatMap(r => [0, 1, 2].map(c => ({ r, c })));
  return (
    <svg className="br-poster" viewBox="0 0 640 640" role="img" aria-label="Illustration of an identity system: a ring cut by a diagonal at the centre of a three by three grid of modules" preserveAspectRatio="xMidYMid meet">
      <g className="br-poster__grid">
        {cells.map(({ r, c }) => <rect key={r * 3 + c} x={60 + c * 180} y={60 + r * 180} width="160" height="160" rx="6" className={r === 1 && c === 1 ? "br-poster__cell br-poster__cell--mark" : "br-poster__cell"} />)}
      </g>
      <g className="br-poster__mark">
        <path d="M320 232a88 88 0 1 0 62 26" className="ip-ink" strokeWidth="14" />
        <path d="M262 378 378 262" className="ip-ink" strokeWidth="14" />
        <circle cx="378" cy="262" r="12" className="ip-fill" />
      </g>
      <circle cx="150" cy="150" r="46" className="ip-fill br-poster__swatch" />
      <path d="M500 130 540 210H460z" className="ip-ink" />
      <path d="M130 500h60M130 530h40M130 560h72" className="ip-ink" />
      <rect x="470" y="470" width="110" height="70" rx="6" className="ip-ink" />
    </svg>
  );
}
