import { catalogueDetail, type CatalogueDetail } from "./catalogue-detail.generated";

/** Server-only product page copy. Never import from a client component or a Pages Function. */
export type { CatalogueDetail };
export function getDetail(id: string): CatalogueDetail {
  const d = catalogueDetail[id];
  if (!d) throw new Error("Missing catalogue detail for " + id);
  return d;
}
