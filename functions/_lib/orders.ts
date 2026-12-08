import type { D1Like } from "./types";

export type OrderItem = { id: string; title: string; qty: number; lineBaisa: number };
export type OrderRow = {
  ref: string;
  status: "pending" | "paid" | "failed";
  total_baisa: number;
  currency: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  customer_note: string | null;
  items_json: string;
  paymob_intention_id: string | null;
  paymob_txn_id: string | null;
  work_order_sent_at: string | null;
  receipt_sent_at: string | null;
  created_at: string;
  paid_at: string | null;
};
export type NewOrder = {
  ref: string;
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
      "INSERT INTO orders (ref, status, total_baisa, currency, customer_name, customer_email, customer_phone, customer_note, items_json, created_at) VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(o.ref, o.totalBaisa, o.currency, o.customer.name, o.customer.email, o.customer.phone, o.customer.note ?? "", JSON.stringify(o.items), now())
    .run();
}

export async function getOrder(db: D1Like, ref: string): Promise<OrderRow | null> {
  return db.prepare("SELECT * FROM orders WHERE ref = ?").bind(ref).first<OrderRow>();
}

export async function setIntentionId(db: D1Like, ref: string, intentionId: string): Promise<void> {
  await db.prepare("UPDATE orders SET paymob_intention_id = ? WHERE ref = ?").bind(intentionId, ref).run();
}

/** True only for the one call that moves the order to paid (from pending, or from failed after a retried attempt). */
export async function markPaid(db: D1Like, ref: string, txnId: string): Promise<boolean> {
  const r = await db
    .prepare("UPDATE orders SET status = 'paid', paymob_txn_id = ?, paid_at = ? WHERE ref = ? AND status IN ('pending', 'failed')")
    .bind(txnId, now(), ref)
    .run();
  return r.meta?.changes === 1;
}

export async function markFailed(db: D1Like, ref: string): Promise<void> {
  await db.prepare("UPDATE orders SET status = 'failed' WHERE ref = ? AND status = 'pending'").bind(ref).run();
}

export async function markEmailSent(db: D1Like, ref: string, which: "work_order" | "receipt"): Promise<void> {
  const column = which === "work_order" ? "work_order_sent_at" : "receipt_sent_at";
  await db.prepare(`UPDATE orders SET ${column} = ? WHERE ref = ?`).bind(now(), ref).run();
}
