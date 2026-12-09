import { getCheckoutItem } from "./catalog";
import type { BasketLine } from "./pricing";

export const BASKET_KEY = "aiwa-shop-basket-v1";

/** Rebuild a trusted basket from untrusted stored data. Unknown ids and bad quantities are dropped and counted. */
export function sanitizeBasket(raw: unknown): { lines: BasketLine[]; dropped: number } {
  if (!Array.isArray(raw)) return { lines: [], dropped: raw == null ? 0 : 1 };
  const qty = new Map<string, number>();
  let dropped = 0;
  for (const entry of raw) {
    const e = entry && typeof entry === "object" ? (entry as Record<string, unknown>) : null;
    const item = e && typeof e.id === "string" ? getCheckoutItem(e.id) : undefined;
    if (!item || typeof e?.qty !== "number" || !Number.isInteger(e.qty) || e.qty < 1) { dropped++; continue; }
    qty.set(item.id, Math.min(item.maxQty, (qty.get(item.id) ?? 0) + e.qty));
  }
  return { lines: [...qty].map(([id, q]) => ({ id, qty: q })), dropped };
}

export function addToBasket(lines: BasketLine[], id: string, qty = 1): BasketLine[] {
  const item = getCheckoutItem(id);
  if (!item || !Number.isInteger(qty) || qty < 1) return lines;
  const existing = lines.find(l => l.id === id);
  if (!existing) return [...lines, { id, qty: Math.min(item.maxQty, qty) }];
  return lines.map(l => (l.id === id ? { id, qty: Math.min(item.maxQty, l.qty + qty) } : l));
}

export function setQty(lines: BasketLine[], id: string, qty: number): BasketLine[] {
  const item = getCheckoutItem(id);
  if (!item || !Number.isFinite(qty)) return lines;
  const next = Math.min(item.maxQty, Math.max(1, Math.trunc(qty)));
  return lines.map(l => (l.id === id ? { id, qty: next } : l));
}

export const removeLine = (lines: BasketLine[], id: string): BasketLine[] => lines.filter(l => l.id !== id);
export const basketCount = (lines: BasketLine[]): number => lines.reduce((n, l) => n + l.qty, 0);
export const basketTotalBaisa = (lines: BasketLine[]): number => lines.reduce((n, l) => n + l.qty * (getCheckoutItem(l.id)?.unitBaisa ?? 0), 0);
