import type { CSSProperties } from "react";

/** Server-rendered word split for masked rise animations. `em` words take the page's italic emphasis face. */
export function SplitText({ text, em, start = 0 }: { text: string; em?: string; start?: number }) {
  const words = text.split(" ").filter(Boolean).map(word => ({ word, em: false }));
  if (em) words.push(...em.split(" ").filter(Boolean).map(word => ({ word, em: true })));
  return <>{words.map((item, i) => (
    <span key={i}><span className="ph-w"><span className="ph-w__i" style={{ "--wi": start + i } as CSSProperties}>{item.em ? <em>{item.word}</em> : item.word}</span></span>{" "}</span>
  ))}</>;
}
