import type { D1Like } from "./types";

export type OrderItem = { id: string; title: string; qty: number; lineBaisa: number };
export type OrderRow = {
  ref: string;
  status: "pending" | "paid" | "failed";
  total_baisa: number;
  subtotal_baisa: number;
  vat_baisa: number;
  currency: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_note: string | null;
  items_json: string;
  paymob_intention_id: string | null;
  paymob_order_id: string | null;
  paymob_txn_id: string | null;
  work_order_sent_at: string | null;
  receipt_sent_at: string | null;
  created_at: string;
  paid_at: string | null;
  intake_json: string | null;
  intake_at: string | null;
};
export type NewOrder = {
  ref: string;
  subtotalBaisa: number;
  vatBaisa: number;
  totalBaisa: number;
  currency: string;
  customer: { name: string; email: string; phone: string; note?: string };
  items: OrderItem[];
};

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newOrderRef(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return "AIWA-" + [...bytes].map(b => B32[b & 31]).join("");
}

const now = () => new Date().toISOString();

export async function createOrder(db: D1Like, o: NewOrder): Promise<void> {
  await db
    .prepare(
      "INSERT INTO orders (ref, status, subtotal_baisa, vat_baisa, total_baisa, currency, customer_name, customer_email, customer_phone, customer_note, items_json, created_at) VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(o.ref, o.subtotalBaisa, o.vatBaisa, o.totalBaisa, o.currency, o.customer.name, o.customer.email, o.customer.phone, o.customer.note ?? "", JSON.stringify(o.items), now())
    .run();
}

export async function getOrder(db: D1Like, ref: string): Promise<OrderRow | null> {
  return db.prepare("SELECT * FROM orders WHERE ref = ?").bind(ref).first<OrderRow>();
}

/** Stores Paymob's ids. paymob_order_id is the signed link between a callback and our order. */
export async function setIntentionId(db: D1Like, ref: string, intentionId: string, paymobOrderId: string): Promise<void> {
  await db.prepare("UPDATE orders SET paymob_intention_id = ?, paymob_order_id = ? WHERE ref = ?").bind(intentionId, paymobOrderId, ref).run();
}

/** True only for the one call that moves the order to paid (from pending, or from failed after a retried attempt). */
export async function markPaid(db: D1Like, ref: string, txnId: string): Promise<boolean> {
  try {
    const r = await db
      .prepare("UPDATE orders SET status = 'paid', paymob_txn_id = ?, paid_at = ? WHERE ref = ? AND status IN ('pending', 'failed')")
      .bind(txnId, now(), ref)
      .run();
    return r.meta?.changes === 1;
  } catch {
    // The unique index refuses a transaction id that already paid another order.
    return false;
  }
}

export async function markFailed(db: D1Like, ref: string): Promise<void> {
  await db.prepare("UPDATE orders SET status = 'failed' WHERE ref = ? AND status = 'pending'").bind(ref).run();
}

export async function markEmailSent(db: D1Like, ref: string, which: "work_order" | "receipt"): Promise<void> {
  const column = which === "work_order" ? "work_order_sent_at" : "receipt_sent_at";
  await db.prepare(`UPDATE orders SET ${column} = ? WHERE ref = ?`).bind(now(), ref).run();
}

const CLAIM_STALE_MS = 5 * 60_000;
const claimColumns = { work_order: ["work_order_claim_at", "work_order_sent_at"], receipt: ["receipt_claim_at", "receipt_sent_at"] } as const;

/** Take the right to send one email. False if it was already sent or another delivery holds a fresh claim. */
export async function claimEmail(db: D1Like, ref: string, which: "work_order" | "receipt", nowMs = Date.now()): Promise<boolean> {
  const [claim, sent] = claimColumns[which];
  const r = await db
    .prepare(`UPDATE orders SET ${claim} = ? WHERE ref = ? AND ${sent} IS NULL AND (${claim} IS NULL OR ${claim} < ?)`)
    .bind(nowMs, ref, nowMs - CLAIM_STALE_MS)
    .run();
  return r.meta?.changes === 1;
}

export async function releaseEmailClaim(db: D1Like, ref: string, which: "work_order" | "receipt"): Promise<void> {
  const [claim] = claimColumns[which];
  await db.prepare(`UPDATE orders SET ${claim} = NULL WHERE ref = ?`).bind(ref).run();
}

export async function countRecentPending(db: D1Like, sinceIso: string): Promise<number> {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM orders WHERE status = 'pending' AND created_at > ?").bind(sinceIso).first<{ n: number }>();
  return Number(row?.n ?? 0);
}

export async function saveIntake(db: D1Like, ref: string, json: string): Promise<void> {
  await db.prepare("UPDATE orders SET intake_json = ?, intake_at = ? WHERE ref = ?").bind(json, now(), ref).run();
}
