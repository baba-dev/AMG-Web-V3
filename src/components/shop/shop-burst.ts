/** Fire-and-forget bridge: any component can ask the (lazy) OGL burst layer to ripple from an element. */
export const BURST_EVENT = "aiwa-shop-burst";
export function burstAt(el: Element) {
  if (typeof window === "undefined") return;
  const r = el.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent(BURST_EVENT, { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
}
