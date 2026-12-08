import { nodeLayout } from "@/lib/testimonials";

/** Pure link layout shared by the WebGL scene and the static poster (kept free of ogl so the poster never pulls the scene into the page). */
/** Links inside a cluster: each node joins the next in its sector (a chain), and the last closes back to the first when the cluster has three or more. */
export function clusterPairs(): [number, number][] {
  const pairs: [number, number][] = [];
  for (const sector of new Set(nodeLayout.map(n => n.sector))) {
    const idx = nodeLayout.map((n, i) => (n.sector === sector ? i : -1)).filter(i => i >= 0);
    for (let k = 0; k < idx.length - 1; k++) pairs.push([idx[k], idx[k + 1]]);
    if (idx.length >= 3) pairs.push([idx[idx.length - 1], idx[0]]);
  }
  return pairs;
}
/** Faint bridges between neighbouring clusters, drawn last. */
export function bridgePairs(): [number, number][] {
  const first = (s: string) => nodeLayout.findIndex(n => n.sector === s);
  return [[first("web"), first("marketing")], [first("web"), first("tech")], [first("marketing"), first("events")], [first("tech"), first("events")]];
}
