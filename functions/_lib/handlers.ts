import { validateCustomer } from "../../src/lib/shop/customer";
import { priceBasket } from "../../src/lib/shop/pricing";
import { sendMail as defaultSendMail, teamAddress, type SendMail } from "./mail";
import { intakeUrl } from "./intake";
import { buildAlertEmail, buildReceiptEmail, buildWorkOrderEmail } from "./mail-templates";
import { claimEmail, countRecentPending, createOrder, getOrder, markEmailSent, markFailed, markPaid, newOrderRef, releaseEmailClaim, setIntentionId, type OrderItem, type OrderRow } from "./orders";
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

const MAX_PENDING_PER_HOUR = 100;

export async function handleCheckout(req: Request, env: Env, deps: Deps = {}): Promise<Response> {
  if (env.SHOP_ENABLED !== "true") return json({ error: "The shop is not open yet." }, 503);
  if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return json({ error: "Unsupported content type." }, 415);
  const origin = req.headers.get("origin");
  if (origin && origin !== (env.SITE_ORIGIN ?? "").replace(/\/+$/, "")) return json({ error: "Forbidden." }, 403);
  const text = await req.text();
  if (text.length > MAX_BODY) return json({ error: "Request too large." }, 413);
  if ((await countRecentPending(env.DB, new Date(Date.now() - 3_600_000).toISOString())) >= MAX_PENDING_PER_HOUR) {
    return json({ error: "Too many orders right now. Please try again later." }, 429, { "Retry-After": "600" });
  }
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { parsed = undefined; }
  const body = parsed as { items?: unknown; customer?: unknown } | undefined;
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Invalid request." }, 400);
  const priced = priceBasket(body.items);
  if (!priced.ok) return json({ error: priced.error }, 400);
  const cust = validateCustomer(body.customer);
  if (!cust.ok) return json({ error: cust.error }, 400);

  const ref = newOrderRef();
  const items: OrderItem[] = priced.lines.map(l => ({ id: l.item.id, title: l.item.title, qty: l.qty, lineBaisa: l.lineBaisa }));
  await createOrder(env.DB, { ref, subtotalBaisa: priced.subtotalBaisa, vatBaisa: priced.vatBaisa, totalBaisa: priced.totalBaisa, currency: "OMR", customer: cust.customer, items });
  try {
    const { checkoutUrl, paymobIntentionId, paymobOrderId } = await createIntention(env, { orderRef: ref, totalBaisa: priced.totalBaisa, vatBaisa: priced.vatBaisa, items: priced.lines, customer: cust.customer, fetchImpl: deps.fetchImpl });
    await setIntentionId(env.DB, ref, paymobIntentionId, paymobOrderId);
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
  // The signed payload carries Paymob's order id, not our reference: bind it to the order we created.
  if (!order.paymob_order_id || order.paymob_order_id !== cb.paymobOrderId) {
    console.warn("webhook: order id does not match stored intention", cb.orderRef);
    return json({ ok: true, ignored: "unbound" });
  }
  const mail = deps.sendMail ?? defaultSendMail;
  const team = teamAddress(env,env.SHOP_ORDER_EMAIL || "imaad@aiwamediagroup.com");
  if (cb.amountBaisa !== order.total_baisa || cb.currency !== order.currency) {
    console.warn("webhook: amount/currency mismatch", cb.orderRef);
    if (cb.success && team) {
      try { await mail(env, { ...buildAlertEmail(team.to, order, cb.paymobTxnId, { amountBaisa: cb.amountBaisa, currency: cb.currency }), ...team }); } catch { /* best effort */ }
    }
    return json({ ok: true, ignored: "mismatch" });
  }
  if (!cb.success) {
    await markFailed(env.DB, cb.orderRef);
    return json({ ok: true, status: "failed" });
  }
  await markPaid(env.DB, cb.orderRef, cb.paymobTxnId);
  const paid = (await getOrder(env.DB, cb.orderRef)) as OrderRow;
  if (paid.status !== "paid") return json({ ok: true, ignored: "not payable" });
  try {
    if (!team) throw new Error("recipient_configuration");
    if (await claimEmail(env.DB, paid.ref, "work_order")) {
      try { await mail(env, { ...buildWorkOrderEmail(paid, team.to), ...team }); } catch (e) { await releaseEmailClaim(env.DB, paid.ref, "work_order"); throw e; }
      await markEmailSent(env.DB, paid.ref, "work_order");
    }
    if (await claimEmail(env.DB, paid.ref, "receipt")) {
      try { await mail(env, { ...buildReceiptEmail(paid, { vatNumber: env.SHOP_VAT_NUMBER, intakeUrl: await intakeUrl(env, paid.ref) }), replyTo: env.EMAIL_REPLY_TO ?? team.to }); } catch (e) { await releaseEmailClaim(env.DB, paid.ref, "receipt"); throw e; }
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
