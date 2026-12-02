import "./saas-scenes.css";

/** Original hero illustration: an envelope opening among floating app windows. Decorative; pure SVG + CSS. */
export function SaasArt() {
  return (
    <svg className="saas-art" viewBox="0 0 640 560" aria-hidden="true" focusable="false" data-work-pause>
      <defs>
        <linearGradient id="sa-env" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb7d0"/><stop offset="1" stopColor="#ef6a9a"/></linearGradient>
        <radialGradient id="sa-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#f59abb" stopOpacity=".5"/><stop offset="1" stopColor="#f59abb" stopOpacity="0"/></radialGradient>
      </defs>
      <circle cx="320" cy="285" r="250" fill="url(#sa-glow)"/>
      <circle className="saas-art__ring" cx="320" cy="285" r="236" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 15" strokeLinecap="round" opacity=".55"/>
      <circle className="saas-art__ring saas-art__ring--rev" cx="320" cy="285" r="196" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="30 18" opacity=".25"/>

      <g className="saas-art__win saas-art__win--a">
        <rect x="26" y="96" width="190" height="128" rx="14" fill="#8ea5ff"/>
        <rect x="26" y="96" width="190" height="28" rx="14" fill="#6f87f0"/>
        <circle cx="46" cy="110" r="5" fill="#fff" opacity=".85"/><circle cx="62" cy="110" r="5" fill="#fff" opacity=".6"/>
        <rect x="46" y="140" width="110" height="9" rx="4.5" fill="#fff" opacity=".9"/><rect x="46" y="160" width="140" height="9" rx="4.5" fill="#fff" opacity=".55"/><rect x="46" y="180" width="80" height="9" rx="4.5" fill="#fff" opacity=".55"/>
      </g>
      <g className="saas-art__win saas-art__win--b">
        <rect x="446" y="70" width="170" height="118" rx="14" fill="#c3eb6a"/>
        <rect x="446" y="70" width="170" height="26" rx="14" fill="#a9d84a"/>
        <rect x="464" y="116" width="26" height="56" rx="5" fill="#1c321e" opacity=".85"/><rect x="500" y="132" width="26" height="40" rx="5" fill="#1c321e" opacity=".6"/><rect x="536" y="104" width="26" height="68" rx="5" fill="#1c321e" opacity=".85"/><rect x="572" y="144" width="26" height="28" rx="5" fill="#1c321e" opacity=".5"/>
      </g>
      <g className="saas-art__win saas-art__win--c">
        <rect x="454" y="372" width="160" height="112" rx="14" fill="#f2ad67"/>
        <rect x="474" y="396" width="120" height="12" rx="6" fill="#40271b" opacity=".8"/><rect x="474" y="420" width="90" height="12" rx="6" fill="#40271b" opacity=".5"/><rect x="474" y="444" width="105" height="12" rx="6" fill="#40271b" opacity=".5"/>
      </g>

      <g className="saas-art__env">
        <rect x="170" y="262" width="300" height="190" rx="16" fill="#d9487f"/>
        <g className="saas-art__letter"><rect x="200" y="226" width="240" height="150" rx="8" fill="#fff"/><rect x="224" y="252" width="140" height="10" rx="5" fill="#f59abb"/><rect x="224" y="276" width="190" height="8" rx="4" fill="#cfd0ca"/><rect x="224" y="294" width="170" height="8" rx="4" fill="#cfd0ca"/><rect x="224" y="312" width="120" height="8" rx="4" fill="#cfd0ca"/></g>
        <path d="M170 280 L320 372 L470 280 V436 a16 16 0 0 1 -16 16 H186 a16 16 0 0 1 -16 -16 Z" fill="url(#sa-env)"/>
        <path className="saas-art__flap" d="M170 262 H470 L320 360 Z" fill="#ff8fb7"/>
      </g>

      <g className="saas-art__at">
        <circle cx="500" cy="300" r="40" fill="#8ea5ff"/>
        <text x="500" y="317" textAnchor="middle" fontSize="44" fontWeight="700" fill="#fff" fontFamily="var(--type-body)">@</text>
      </g>
      {[[90, 330, 14], [570, 250, 10], [150, 480, 12], [330, 60, 11]].map(([x, y, r], i) => (
        <path key={i} className={"saas-art__spark saas-art__spark--" + i} d={`M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`} fill="#fff"/>
      ))}
    </svg>
  );
}
