import { readBoundedBody } from "./bounded-body";
import { getCheckoutItem } from "../../src/lib/shop/catalog";
import { catalogueRequirements } from "../../src/lib/shop/catalogue-intake.generated";
import { getOrder, saveIntake, type OrderItem } from "./orders";
import { oneLine } from "./mail-templates";
import { renderRegisteredEmail } from "./email/registry";
import { sendMail as defaultSendMail, teamAddress, type MailMessage, type SendMail } from "./mail";
import type { Env } from "./types";

const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");

/** Stateless capability token for the order's intake page: HMAC of the reference, domain-separated from Paymob's callback HMAC. */
export async function intakeToken(env: Pick<Env, "PAYMOB_HMAC_SECRET">, ref: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(env.PAYMOB_HMAC_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode("aiwa-shop-intake:v1:" + ref))).slice(0, 40);
}

export async function intakeUrl(env: Pick<Env, "PAYMOB_HMAC_SECRET" | "SITE_ORIGIN">, ref: string): Promise<string> {
  return `${env.SITE_ORIGIN.replace(/\/+$/, "")}/shop/intake?ref=${encodeURIComponent(ref)}&t=${await intakeToken(env, ref)}`;
}

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const REF = /^AIWA-[A-Z2-7]{10}$/;
const MAX_ANSWER = 3000, MAX_BODY = 30_000;

function constantEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function authorised(env: Env, ref: string, token: string) {
  if (!REF.test(ref) || !token) return null;
  if (!constantEq(await intakeToken(env, ref), token)) return null;
  const order = await getOrder(env.DB, ref);
  return order && order.status === "paid" ? order : null;
}

/** GET: what to ask for, per ordered item. Only for a paid order and a valid token. */
export async function handleIntakeGet(req: Request, env: Env): Promise<Response> {
  const u = new URL(req.url);
  const order = await authorised(env, u.searchParams.get("ref") ?? "", u.searchParams.get("t") ?? "");
  if (!order) return json({ error: "Not found." }, 404);
  const items = (JSON.parse(order.items_json) as OrderItem[]).map(i => {
    const c = getCheckoutItem(i.id);
    return { id: i.id, title: i.title, qty: i.qty, requirements: (c && catalogueRequirements[c.id]) || "", timeline: c?.timeline ?? "" };
  });
  return json({ ref: order.ref, items, submitted: !!order.intake_at });
}

type Answers = { business: string; contact: string; items: { id: string; answer: string }[]; extra: string };

function parseAnswers(raw: unknown, allowed: Set<string>): Answers | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\0/g, "").trim().slice(0, max) : "");
  const items: Answers["items"] = [];
  if (!Array.isArray(r.items)) return null;
  for (const e of r.items) {
    const o = e as Record<string, unknown>;
    if (typeof o?.id !== "string" || !allowed.has(o.id)) return null;
    items.push({ id: o.id, answer: text(o.answer, MAX_ANSWER) });
  }
  const a = { business: text(r.business, 200), contact: text(r.contact, 200), items, extra: text(r.extra, MAX_ANSWER) };
  return a.business && items.some(i => i.answer) ? a : null;
}

export function buildIntakeEmail(to: MailMessage["to"], cc: string[] | undefined, order: { ref: string; customer_name: string | null; customer_email: string | null; customer_phone: string | null; created_at:string }, a: Answers, titles: Map<string, string>): MailMessage {
  const lines = [
    `Intake received for order ${order.ref}`,
    `Customer: ${oneLine(order.customer_name ?? "")} / ${oneLine(order.customer_email ?? "")} / ${oneLine(order.customer_phone ?? "")}`,
    `Business: ${a.business}`,
    `Preferred contact: ${a.contact}`,
    "",
    ...a.items.flatMap(i => [`## ${titles.get(i.id) ?? i.id}`, i.answer, ""]),
    "Anything else:", a.extra,
  ];
  const text = lines.join("\n");
  const rendered=renderRegisteredEmail("intake-notification",{
    category:"POST-PAYMENT INTAKE / TEAM",headline:"New order brief received.",
    intro:"The customer submitted a brief for a verified paid order.",
    reference:order.ref,issuedAt:order.created_at,status:"Brief received",
    details:[{label:"Customer",value:order.customer_name??""},{label:"Customer email",value:order.customer_email??""},{label:"Customer phone",value:order.customer_phone??""}],
    message:lines.slice(2).join("\n"),
    purpose:"Internal operational notification for an Aiwa shop order intake.",
  });
  return {to,...(cc?.length?{cc}:{}),subject:oneLine("Intake for order "+order.ref),...rendered,id:order.ref+"-intake",sentAt:order.created_at,deliveryClass:"commerce"};

}

/** POST: store the brief and tell the team. Safe to resubmit; each submission replaces the last and re-notifies. */
export async function handleIntakePost(req: Request, env: Env, deps: { sendMail?: SendMail } = {}): Promise<Response> {
  if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return json({ error: "Unsupported content type." }, 415);
  const origin = req.headers.get("origin");
  if (origin && origin !== (env.SITE_ORIGIN ?? "").replace(/\/+$/, "")) return json({ error: "Forbidden." }, 403);
  const text = await readBoundedBody(req, MAX_BODY).catch(() => null);
  if (text === null) return json({ error: "Request too large." }, 413);
  let body: { ref?: unknown; t?: unknown; answers?: unknown } | null;
  try { body = JSON.parse(text); } catch { body = null; }
  if (!body || typeof body !== "object") return json({ error: "Invalid request." }, 400);
  const order = await authorised(env, String(body.ref ?? ""), String(body.t ?? ""));
  if (!order) return json({ error: "Not found." }, 404);
  const ordered = JSON.parse(order.items_json) as OrderItem[];
  const answers = parseAnswers(body.answers, new Set(ordered.map(i => i.id)));
  if (!answers) return json({ error: "Please add your business name and at least one answer." }, 400);
  await saveIntake(env.DB, order.ref, JSON.stringify(answers));
  const team = teamAddress(env, env.SHOP_ORDER_EMAIL || "imaad@aiwamediagroup.com");
  try {
    if (!team) throw new Error("no team address");
    await (deps.sendMail ?? defaultSendMail)(env, buildIntakeEmail(team.to, team.cc, order, answers, new Map(ordered.map(i => [i.id, i.title]))));
  } catch {
    console.error("intake: email failed", order.ref);
    return json({ error: "Saved, but we could not notify the team. Please try again in a moment." }, 500);
  }
  return json({ ok: true });
}
