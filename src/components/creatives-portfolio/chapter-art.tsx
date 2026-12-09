import type { ChapterId } from "@/lib/creatives-portfolio";

const colour: Record<ChapterId, string> = { design: "#ef6559", photography: "#8fc9cc", film: "#f2b65d", motion: "#a7a3f3", social: "#ed8fb0", events: "#b8d67b" };

/** Original decorative scene per chapter. Strokes use currentColor; `.cp-loop` parts animate slowly and honour pause and reduced motion. */
export function ChapterArt({ id }: { id: ChapterId }) {
  return (
    <svg className="cp-art" data-art={id} viewBox="0 0 320 200" aria-hidden="true" focusable="false" style={{ "--cp-art": colour[id] } as React.CSSProperties}>
      {id === "design" && <>
        <rect x="36" y="28" width="104" height="144" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <rect className="cp-loop cp-loop--pulse" x="50" y="44" width="76" height="52" fill="var(--cp-art)" />
        <path d="M50 116h76M50 134h52" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle className="cp-loop cp-loop--spin" cx="228" cy="86" r="42" fill="none" stroke="var(--cp-art)" strokeWidth="6" strokeDasharray="40 14" />
        <path d="M190 164h76l-38-34z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </>}
      {id === "photography" && <>
        <circle cx="160" cy="100" r="62" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle className="cp-loop cp-loop--focus" cx="160" cy="100" r="36" fill="none" stroke="var(--cp-art)" strokeWidth="5" />
        <circle cx="160" cy="100" r="9" fill="var(--cp-art)" />
        <path d="M70 52V30h22M250 52V30h-22M70 148v22h22M250 148v22h-22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </>}
      {id === "film" && <>
        <rect x="16" y="56" width="288" height="88" fill="none" stroke="currentColor" strokeWidth="3" />
        <g className="cp-loop cp-loop--slide" fill="var(--cp-art)">
          <rect x="30" y="70" width="48" height="60" /><rect x="94" y="70" width="48" height="60" opacity=".75" />
          <rect x="158" y="70" width="48" height="60" opacity=".5" /><rect x="222" y="70" width="48" height="60" opacity=".3" />
        </g>
        <path d="M16 44h288M16 156h288" stroke="currentColor" strokeWidth="3" strokeDasharray="6 10" />
      </>}
      {id === "motion" && <>
        <path d="M24 160C80 30 130 30 160 100S250 170 296 40" fill="none" stroke="currentColor" strokeWidth="3" />
        <path className="cp-loop cp-loop--draw" d="M24 160C80 30 130 30 160 100S250 170 296 40" fill="none" stroke="var(--cp-art)" strokeWidth="6" strokeLinecap="round" pathLength="1" />
        <g fill="var(--cp-art)"><path d="M24 150l9 10-9 10-9-10z" /><path d="M160 90l9 10-9 10-9-10z" /><path d="M296 30l9 10-9 10-9-10z" /></g>
      </>}
      {id === "social" && <>
        <rect x="116" y="14" width="88" height="172" rx="14" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle className="cp-loop cp-loop--pulse" cx="160" cy="70" r="20" fill="var(--cp-art)" />
        <path d="M132 112h56M140 130h40" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <rect className="cp-loop cp-loop--drift" x="36" y="52" width="54" height="54" rx="8" fill="none" stroke="var(--cp-art)" strokeWidth="4" />
        <rect className="cp-loop cp-loop--drift" x="230" y="98" width="54" height="54" rx="8" fill="none" stroke="var(--cp-art)" strokeWidth="4" />
      </>}
      {id === "events" && <>
        <path className="cp-loop cp-loop--sweep" d="M160 10L110 160h100z" fill="var(--cp-art)" opacity=".35" />
        <path d="M60 10L26 160h74zM260 10l34 150h-74z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M20 176h280" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <g fill="currentColor"><circle cx="96" cy="164" r="7" /><circle cx="134" cy="167" r="7" /><circle cx="172" cy="164" r="7" /><circle cx="212" cy="167" r="7" /></g>
      </>}
    </svg>
  );
}
