/** A thin line down the story's left edge, drawn by scroll progress. Fully drawn (progress 1) at rest, with no JS or reduced motion. */
export function Rail() {
  return <div className="cp-rail" data-progress="1" aria-hidden="true"><span className="cp-rail__line" /></div>;
}
