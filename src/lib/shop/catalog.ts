import { catalogueRecords, type CatalogueRecord } from "./catalogue.generated";

/**
 * Shop catalogue, shared by the UI and the checkout functions (single source of truth).
 * Generated from the owner's Service Catalogue (see scripts/import-shop-catalogue.mjs). Prices are the owner's "from" prices:
 * a configurable item is bought at its base scope and the team confirms any difference after payment.
 */
export type ShopItem = CatalogueRecord;

export const shopItems: readonly ShopItem[] = catalogueRecords;

export function getItem(id: string): ShopItem | undefined {
  return shopItems.find(item => item.id === id);
}

/** Only these can enter the basket or be priced by the checkout API. Everything else is a WhatsApp conversation. */
export function getCheckoutItem(id: string): ShopItem | undefined {
  const item = getItem(id);
  return item && item.mode === "checkout" && item.unitBaisa !== null ? item : undefined;
}

export type ShopCategory = { slug: string; title: string; items: ShopItem[] };

/** Categories in catalogue order, each holding its items. */
export function shopCategories(): ShopCategory[] {
  const map = new Map<string, ShopCategory>();
  for (const item of shopItems) {
    const c = map.get(item.categorySlug) ?? { slug: item.categorySlug, title: item.category, items: [] };
    c.items.push(item);
    map.set(item.categorySlug, c);
  }
  return [...map.values()];
}
