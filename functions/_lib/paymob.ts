import type { PricedLine } from "../../src/lib/shop/pricing";
import type { Env } from "./types";

/** Paymob minor units per 1 OMR. Unconfirmed by the docs: verify with sandbox keys (docs/shop-paymob-notes.md). */
export const OMR_MINOR_UNITS_PER_OMR = 1000;
const BAISA_PER_OMR = 1000;
const DEFAULT_BASE = "https://oman.paymob.com";

const toMinor = (baisa: number) => Math.round((baisa * OMR_MINOR_UNITS_PER_OMR) / BAISA_PER_OMR);
const fromMinor = (minor: number) => Math.round((minor * BAISA_PER_OMR) / OMR_MINOR_UNITS_PER_OMR);
const baseUrl = (env: Pick<Env, "PAYMOB_BASE_URL">) => (env.PAYMOB_BASE_URL || DEFAULT_BASE).replace(/\/+$/, "");

export type IntentionInput = {
  orderRef: string;
  totalBaisa: number;
  vatBaisa?: number;
  items: PricedLine[];
  customer: { name: string; email: string; phone: string };
  fetchImpl?: typeof fetch;
};

export async function createIntention(
  env: Pick<Env, "PAYMOB_SECRET_KEY" | "PAYMOB_PUBLIC_KEY" | "PAYMOB_INTEGRATION_IDS" | "PAYMOB_BASE_URL" | "SITE_ORIGIN">,
  input: IntentionInput,
): Promise<{ checkoutUrl: string; paymobIntentionId: string; paymobOrderId: string }> {
  const doFetch = input.fetchImpl ?? fetch;
  const [first, ...rest] = input.customer.name.trim().split(/\s+/);
  const origin = env.SITE_ORIGIN.replace(/\/+$/, "");
  const body = {
    amount: toMinor(input.totalBaisa),
    currency: "OMR",
    payment_methods: env.PAYMOB_INTEGRATION_IDS.split(",").map(s => Number(s.trim())).filter(n => Number.isInteger(n) && n > 0),
    // One item per line at its line total, so the item amounts always sum to the order amount.
    items: [
      ...input.items.map(l => ({ name: `${l.item.title} x ${l.qty}`.slice(0, 50), amount: toMinor(l.lineBaisa), description: l.item.title.slice(0, 255), quantity: 1 })),
      ...(input.vatBaisa ? [{ name: "VAT 5%", amount: toMinor(input.vatBaisa), description: "Value added tax", quantity: 1 }] : []),
    ],
    billing_data: {
      first_name: first || "Customer",
      last_name: rest.join(" ") || "NA",
      email: input.customer.email,
      phone_number: input.customer.phone,
      country: "OM", city: "NA", street: "NA", building: "NA", floor: "NA", apartment: "NA", state: "NA",
    },
    special_reference: input.orderRef,
    notification_url: `${origin}/api/paymob-webhook`,
    redirection_url: `${origin}/shop/thanks?ref=${encodeURIComponent(input.orderRef)}`,
  };
  let res: Response;
  try {
    res = await doFetch(`${baseUrl(env)}/v1/intention/`, {
      method: "POST",
      headers: { Authorization: `Token ${env.PAYMOB_SECRET_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Paymob request failed");
  }
  if (!res.ok) throw new Error(`Paymob rejected the payment request (HTTP ${res.status})`);
  const data = (await res.json().catch(() => null)) as { client_secret?: unknown; id?: unknown; intention_order_id?: unknown } | null;
  if (!data || typeof data.client_secret !== "string" || !data.client_secret) throw new Error("Paymob returned no client secret");
  // The signed callback carries Paymob's order id, not our reference: it is what binds a payment to this order.
  if (data.intention_order_id === undefined || data.intention_order_id === null || data.intention_order_id === "") throw new Error("Paymob returned no order id");
  return {
    checkoutUrl: `${baseUrl(env)}/unifiedcheckout/?publicKey=${encodeURIComponent(env.PAYMOB_PUBLIC_KEY)}&clientSecret=${encodeURIComponent(data.client_secret)}`,
    paymobIntentionId: String(data.id ?? ""),
    paymobOrderId: String(data.intention_order_id),
  };
}

type Json = Record<string, unknown>;
const asObj = (v: unknown): Json | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : null);
const pick = (obj: Json, path: string): unknown => path.split(".").reduce<unknown>((cur, k) => asObj(cur)?.[k], obj);

/** Documented key order (the signed fields include Paymob's order id but NOT merchant_order_id, so the id must be checked against the stored one) for the Processed (POST) transaction callback, read from `obj`. */
const HMAC_KEYS = [
  "amount_cents", "created_at", "currency", "error_occured", "has_parent_transaction", "id", "integration_id",
  "is_3d_secure", "is_auth", "is_capture", "is_refunded", "is_standalone_payment", "is_voided", "order.id", "owner",
  "pending", "source_data.pan", "source_data.sub_type", "source_data.type", "success",
] as const;

export function paymobHmacString(payload: unknown): string | null {
  const obj = asObj(asObj(payload)?.obj);
  if (!obj) return null;
  return HMAC_KEYS.map(k => {
    const v = pick(obj, k);
    return v === null || v === undefined ? "" : String(v);
  }).join("");
}

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");

export async function verifyCallbackHmac(env: Pick<Env, "PAYMOB_HMAC_SECRET">, payload: unknown, receivedHmac: string): Promise<boolean> {
  const message = paymobHmacString(payload);
  if (message === null || typeof receivedHmac !== "string" || receivedHmac.length !== 128) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.PAYMOB_HMAC_SECRET), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
  const got = receivedHmac.toLowerCase();
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}

export function parseCallback(payload: unknown): { orderRef: string; success: boolean; amountBaisa: number; currency: string; paymobTxnId: string; paymobOrderId: string } | null {
  const obj = asObj(asObj(payload)?.obj);
  if (!obj) return null;
  const ref = pick(obj, "order.merchant_order_id");
  const paymobOrderId = pick(obj, "order.id");
  const amount = obj.amount_cents;
  if (typeof ref !== "string" || !ref || typeof amount !== "number" || typeof obj.currency !== "string" || obj.id === undefined || obj.id === null || paymobOrderId === undefined || paymobOrderId === null) return null;
  return {
    orderRef: ref,
    success: obj.success === true && obj.pending !== true && obj.is_voided !== true && obj.is_refunded !== true,
    amountBaisa: fromMinor(amount),
    currency: obj.currency,
    paymobTxnId: String(obj.id),
    paymobOrderId: String(paymobOrderId),
  };
}
