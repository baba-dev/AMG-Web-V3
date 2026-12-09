/**
 * Placeholder product artwork: an original rosette drawn from the item index, in the ink colour.
 * The caption is the service ID. Product pages use the category artwork.
 */
export function ShopThumb({ seed, label }: { seed: number; label: string }) {
  const rings = 9, lobes = 3 + (seed % 5), phase = (seed * 37) % 360;
  const paths = Array.from({ length: rings }, (_, i) => {
    const r = 12 + i * 8, amp = 2 + i * 0.9, pts: string[] = [];
    for (let k = 0; k <= 120; k++) {
      const a = (k / 120) * Math.PI * 2, rr = r + Math.sin(a * lobes + (phase * Math.PI) / 180 + i * 0.5) * amp;
      pts.push(`${k ? "L" : "M"}${(100 + Math.cos(a) * rr).toFixed(1)} ${(100 + Math.sin(a) * rr).toFixed(1)}`);
    }
    return <path key={i} d={pts.join("")} />;
  });
  return (
    <div className="shop-thumb" aria-hidden="true">
      <svg viewBox="0 0 200 200" focusable="false"><g fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.55">{paths}</g></svg>
      <span>{label}</span>
    </div>
  );
}
