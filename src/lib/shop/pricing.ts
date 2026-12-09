import { getCheckoutItem, type ShopItem } from "./catalog";

export type BasketLine = { id: string; qty: number };
export type PricedLine = { item: ShopItem; qty: number; lineBaisa: number };
export type PricedBasket =
  | { ok: true; lines: PricedLine[]; subtotalBaisa: number; vatBaisa: number; totalBaisa: number }
  | { ok: false; error: string };

const MAX_LINES = 20;
/** Omani VAT, added at checkout on top of the displayed (VAT-exclusive) prices. */
export const VAT_PERCENT = 5;
export const vatOf = (subtotalBaisa: number) => Math.round((subtotalBaisa * VAT_PERCENT) / 100);

export function formatOmr(baisa: number): string {
  const whole = Math.trunc(baisa / 1000);
  const frac = String(Math.abs(baisa % 1000)).padStart(3, "0");
  return `OMR ${whole}.${frac}`;
}

/** Validate and price a basket from untrusted input. Prices come only from the catalog. */
export function priceBasket(input: unknown): PricedBasket {
  if (!Array.isArray(input) || input.length === 0) return { ok: false, error: "Your basket is empty." };
  const qtyById = new Map<string, number>();
  for (const raw of input) {
    if (!raw || typeof raw !== "object") return { ok: false, error: "Invalid basket line." };
    const { id, qty } = raw as Record<string, unknown>;
    if (typeof id !== "string" || !getCheckoutItem(id)) return { ok: false, error: "An item in your basket is no longer available." };
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) return { ok: false, error: "Quantities must be whole numbers of 1 or more." };
    qtyById.set(id, (qtyById.get(id) ?? 0) + qty);
  }
  if (qtyById.size > MAX_LINES) return { ok: false, error: "Too many different items in one order." };
  const lines: PricedLine[] = [];
  let subtotalBaisa = 0;
  for (const [id, qty] of qtyById) {
    const item = getCheckoutItem(id)!;
    if (qty > item.maxQty) return { ok: false, error: `The most you can order of "${item.title}" is ${item.maxQty}.` };
    const lineBaisa = (item.unitBaisa as number) * qty;
    lines.push({ item, qty, lineBaisa });
    subtotalBaisa += lineBaisa;
  }
  const vatBaisa = vatOf(subtotalBaisa);
  return { ok: true, lines, subtotalBaisa, vatBaisa, totalBaisa: subtotalBaisa + vatBaisa };
}
