import { priceBasket } from "../../src/lib/shop/pricing";
import { sendMail as defaultSendMail, type SendMail } from "./mail";
import { buildReceiptEmail, buildWorkOrderEmail } from "./mail-templates";
import { createOrder, getOrder, markEmailSent, markFailed, markPaid, newOrderRef, setIntentionId, type OrderItem, type OrderRow } from "./orders";
import { createIntention, parseCallback, verifyCallbackHmac } from "./paymob";
import type { Env } from "./types";

export type Deps = { fetchImpl?: typeof fetch; sendMail?: SendMail };

const MAX_BODY = 20_000;
const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra } });

async function readJson(req: Request): Promise<unknown> {
  const text = await req.text();
  if (text.length > MAX_BODY) return undefined;
  try { return JSON.parse(text); } catch { return undefined; }
}

type Customer = { name: string; email: string; phone: string; note: string };

function validateCustomer(raw: unknown): { ok: true; customer: Customer } | { ok: false; error: string } {
  const c = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!c) return { ok: false, error: "Please enter your details." };
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = str(c.name), email = str(c.email), phone = str(c.phone);
  const note = typeof c.note === "string" ? c.note.trim() : "";
  if (name.length < 1 || name.length > 100) return { ok: false, error: "Please enter your name (up to 100 characters)." };
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!/^[0-9+\-() ]{6,20}$/.test(phone)) return { ok: false, error: "Please enter a valid phone number." };
  if (note.length > 500) return { ok: false, error: "Your note is too long (500 characters maximum)." };
  return { ok: true, customer: { name, email, phone, note } };
}

export async function handleCheckout(req: Request, env: Env, deps: Deps = {}): Promise<Response> {
  const body = (await readJson(req)) as { items?: unknown; customer?: unknown } | undefined;
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Invalid request." }, 400);
  const priced = priceBasket(body.items);
  if (!priced.ok) return json({ error: priced.error }, 400);
  const cust = validateCustomer(body.customer);
  if (!cust.ok) return json({ error: cust.error }, 400);

  const ref = newOrderRef();
  const items: OrderItem[] = priced.lines.map(l => ({ id: l.item.id, title: l.item.title, qty: l.qty, lineBaisa: l.lineBaisa }));
  await createOrder(env.DB, { ref, totalBaisa: priced.totalBaisa, currency: "OMR", customer: cust.customer, items });
  try {
    const { checkoutUrl, paymobIntentionId } = await createIntention(env, { orderRef: ref, totalBaisa: priced.totalBaisa, items: priced.lines, customer: cust.customer, fetchImpl: deps.fetchImpl });
    await setIntentionId(env.DB, ref, paymobIntentionId);
    return json({ checkoutUrl, ref });
  } catch (err) {
    console.error("checkout: payment provider error", ref, err instanceof Error ? err.message : "unknown");
    await markFailed(env.DB, ref);
    return json({ error: "We could not start the payment. Please try again in a moment." }, 502);
  }
}

export async function handleWebhook(req: Request, env: Env, deps: Deps = {}): Promise<Response> {
  const payload = await readJson(req);
  const received = new URL(req.url).searchParams.get("hmac") ?? (payload && typeof payload === "object" ? String((payload as Record<string, unknown>).hmac ?? "") : "");
  if (payload === undefined || !(await verifyCallbackHmac(env, payload, received))) return json({ error: "Invalid signature." }, 401);
  const cb = parseCallback(payload);
  if (!cb) return json({ ok: true, ignored: "unrecognised callback" });
  const order = await getOrder(env.DB, cb.orderRef);
  if (!order) { console.warn("webhook: unknown order", cb.orderRef); return json({ ok: true, ignored: "unknown order" }); }
  if (cb.amountBaisa !== order.total_baisa || cb.currency !== order.currency) {
    console.warn("webhook: amount/currency mismatch", cb.orderRef);
    return json({ ok: true, ignored: "mismatch" });
  }
  if (!cb.success) {
    await markFailed(env.DB, cb.orderRef);
    return json({ ok: true, status: "failed" });
  }
  await markPaid(env.DB, cb.orderRef, cb.paymobTxnId);
  const paid = (await getOrder(env.DB, cb.orderRef)) as OrderRow;
  const mail = deps.sendMail ?? defaultSendMail;
  try {
    if (!paid.work_order_sent_at) {
      await mail(env, buildWorkOrderEmail(paid, env.SHOP_ORDER_EMAIL || "imaad@aiwamediagroup.com"));
      await markEmailSent(env.DB, paid.ref, "work_order");
    }
    if (!paid.receipt_sent_at) {
      await mail(env, buildReceiptEmail(paid));
      await markEmailSent(env.DB, paid.ref, "receipt");
    }
  } catch (err) {
    // Order stays paid; a non-2xx makes Paymob redeliver and only the unsent email is retried.
    console.error("webhook: email failed", paid.ref, err instanceof Error ? err.message : "unknown");
    return json({ error: "Email delivery failed." }, 500);
  }
  return json({ ok: true, status: "paid" });
}

export async function handleOrderStatus(req: Request, env: Env): Promise<Response> {
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  if (!/^AIWA-[A-Z2-7]{10}$/.test(ref)) return json({ error: "Not found." }, 404);
  const order = await getOrder(env.DB, ref);
  if (!order) return json({ error: "Not found." }, 404);
  const items = (JSON.parse(order.items_json) as OrderItem[]).map(i => ({ title: i.title, qty: i.qty }));
  return json({ status: order.status, totalBaisa: order.total_baisa, items });
}
