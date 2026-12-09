import { catalogueRecords, type CatalogueRecord } from "./catalogue.generated";

/**
 * Shop catalogue, shared by the UI and the checkout functions (single source of truth).
 * Generated from the owner's Service Catalogue (see scripts/import-shop-catalogue.mjs). Prices are the owner's "from" prices:
 * a configurable item is bought at its base scope and the team confirms any difference after payment.
 * This module is client-safe and small; product page copy lives in catalog-detail.ts (server only).
 */
export type ShopItem = CatalogueRecord;

export const shopItems: readonly ShopItem[] = catalogueRecords;

const byId = new Map(shopItems.map(item => [item.id, item]));
const bySlug = new Map(shopItems.map(item => [item.slug, item]));

export function getItem(id: string): ShopItem | undefined {
  return byId.get(id);
}
export function getItemBySlug(slug: string): ShopItem | undefined {
  return bySlug.get(slug);
}

/** Only these can enter the basket or be priced by the checkout API. Everything else is a WhatsApp conversation. */
export function getCheckoutItem(id: string): ShopItem | undefined {
  const item = getItem(id);
  return item && item.mode === "checkout" && item.unitBaisa !== null ? item : undefined;
}

export const productPath = (item: Pick<ShopItem, "slug">) => `/shop/${item.slug}`;

export type ShopCategory = { slug: string; title: string; departmentSlug: string; items: ShopItem[] };
export type ShopDepartment = { slug: string; title: string; categories: ShopCategory[]; count: number };

/** Categories in catalogue order, each holding its items. */
export function shopCategories(): ShopCategory[] {
  const map = new Map<string, ShopCategory>();
  for (const item of shopItems) {
    const c = map.get(item.categorySlug) ?? { slug: item.categorySlug, title: item.category, departmentSlug: item.departmentSlug, items: [] };
    c.items.push(item);
    map.set(item.categorySlug, c);
  }
  return [...map.values()];
}

/** Departments in catalogue order, each holding its categories (two-level shop filter). */
export function shopDepartments(): ShopDepartment[] {
  const titles = new Map(shopItems.map(i => [i.departmentSlug, i.department]));
  const map = new Map<string, ShopDepartment>();
  for (const c of shopCategories()) {
    const d = map.get(c.departmentSlug) ?? { slug: c.departmentSlug, title: titles.get(c.departmentSlug)!, categories: [], count: 0 };
    d.categories.push(c);
    d.count += c.items.length;
    map.set(c.departmentSlug, d);
  }
  return [...map.values()];
}
