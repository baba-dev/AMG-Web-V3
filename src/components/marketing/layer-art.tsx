import type { ReactNode } from "react";

/** Five original schematic planes (decorative). Ink follows the theme; the accent comes from the page's --spec-accent. */
const art: Readonly<Record<string, ReactNode>> = {
  "digital-marketing": (
    <>
      <rect className="la-ink" x="30" y="36" width="340" height="228" rx="10" />
      <path className="la-ink" d="M30 76h340" />
      <circle className="la-fill" cx="54" cy="56" r="6" /><circle className="la-ink" cx="76" cy="56" r="6" /><circle className="la-ink" cx="98" cy="56" r="6" />
      <rect className="la-soft" x="52" y="98" width="140" height="64" rx="6" /><rect className="la-fill" x="208" y="98" width="140" height="64" rx="6" />
      <rect className="la-soft" x="52" y="178" width="96" height="64" rx="6" /><rect className="la-soft" x="162" y="178" width="96" height="64" rx="6" /><rect className="la-soft" x="272" y="178" width="76" height="64" rx="6" />
    </>
  ),
  "advertising-campaigns": (
    <>
      <rect className="la-ink" x="50" y="50" width="300" height="150" rx="8" />
      <path className="la-ink" d="M150 200v54M250 200v54M120 254h160" />
      <circle className="la-fill" cx="150" cy="125" r="34" />
      <path className="la-ink" d="M214 100h100M214 125h100M214 150h64" />
    </>
  ),
  "client-servicing": (
    <>
      <path className="la-ink" d="M50 60h210a10 10 0 0 1 10 10v84a10 10 0 0 1-10 10H120l-34 30v-30H50a10 10 0 0 1-10-10V70a10 10 0 0 1 10-10z" />
      <path className="la-fill" d="M150 190h200a10 10 0 0 1 10 10v54a10 10 0 0 1-10 10h-30v26l-30-26h-140a10 10 0 0 1-10-10v-54a10 10 0 0 1 10-10z" transform="translate(-20 -22) scale(1 .9)" />
      <path className="la-ink" d="M72 92h160M72 118h110" />
    </>
  ),
  "brand-identity": (
    <>
      <circle className="la-ink" cx="130" cy="130" r="74" />
      <path className="la-ink" d="M130 56v148M56 130h148" />
      <circle className="la-fill" cx="130" cy="130" r="28" />
      <circle className="la-soft" cx="290" cy="86" r="30" /><circle className="la-fill" cx="290" cy="156" r="30" /><circle className="la-ink" cx="290" cy="226" r="30" />
    </>
  ),
  "print-design": (
    <>
      <rect className="la-ink" x="96" y="30" width="208" height="240" rx="4" />
      <path className="la-ink" d="M72 60h-24M72 240h-24M328 60h24M328 240h24M96 6v-0M200 6v18" />
      <rect className="la-fill" x="120" y="54" width="160" height="90" />
      <path className="la-ink" d="M120 170h160M120 194h160M120 218h100" />
    </>
  ),
};

export function LayerArt({ id }: { id: string }) {
  return (
    <svg className="la" viewBox="0 0 400 300" focusable="false" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {art[id] ?? null}
    </svg>
  );
}
