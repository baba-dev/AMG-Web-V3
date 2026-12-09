import { formatOmr } from "../../src/lib/shop/pricing";
import type { MailMessage } from "./mail";
import type { OrderItem, OrderRow } from "./orders";

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();
const items = (o: OrderRow): OrderItem[] => JSON.parse(o.items_json) as OrderItem[];

function itemRows(o: OrderRow) {
  const list = items(o);
  return {
    text: list.map(i => `- ${i.title} x ${i.qty}: ${formatOmr(i.lineBaisa)}`).join("\n"),
    html: list.map(i => `<tr><td>${escapeHtml(i.title)}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${escapeHtml(formatOmr(i.lineBaisa))}</td></tr>`).join(""),
  };
}

function totals(o: OrderRow) {
  const sub = o.subtotal_baisa || o.total_baisa, vat = o.vat_baisa || 0;
  return {
    text: `Subtotal: ${formatOmr(sub)}\nVAT 5%: ${formatOmr(vat)}\nTotal: ${formatOmr(o.total_baisa)}`,
    html: `<p>Subtotal: ${escapeHtml(formatOmr(sub))}<br>VAT 5%: ${escapeHtml(formatOmr(vat))}<br><strong>Total: ${escapeHtml(formatOmr(o.total_baisa))}</strong></p>`,
  };
}

export const shell = (title: string, body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#111"><div style="background:#111;color:#fff;padding:24px"><strong style="font-size:28px">aiwa.</strong><p>BEYOND THE NOISE.</p></div><div style="padding:24px"><h2>${escapeHtml(title)}</h2>${body}<hr><p>Aiwa Media Group · Muscat, Oman</p></div></div>`;

export function buildWorkOrderEmail(o: OrderRow, to: string): MailMessage {
  const rows = itemRows(o);
  const text = [
    `New paid order ${o.ref}`,
    `Paid: ${o.paid_at ?? ""}`,
    "",
    "Items:",
    rows.text,
    totals(o).text,
    "",
    `Customer: ${o.customer_name ?? ""}`,
    `Email: ${o.customer_email ?? ""}`,
    `Phone: ${o.customer_phone ?? ""}`,
    `Note: ${o.customer_note ?? ""}`,
    `Paymob transaction: ${o.paymob_txn_id ?? ""}`,
  ].join("\n");
  const html = shell(
    `Work order ${o.ref}`,
    `<p>Paid: ${escapeHtml(o.paid_at ?? "")}</p><table style="width:100%;border-collapse:collapse"><tr><th align="left">Item</th><th>Qty</th><th align="right">Total</th></tr>${rows.html}</table>` +
      totals(o).html +
      `<p>Customer: ${escapeHtml(o.customer_name ?? "")}<br>Email: ${escapeHtml(o.customer_email ?? "")}<br>Phone: ${escapeHtml(o.customer_phone ?? "")}</p>` +
      `<p>Note:<br>${escapeHtml(o.customer_note ?? "").replace(/\n/g, "<br>")}</p><p>Paymob transaction: ${escapeHtml(o.paymob_txn_id ?? "")}</p>`,
  );
  return { to, subject: oneLine(`Work order ${o.ref}`), text, html };
}

export function buildReceiptEmail(o: OrderRow, opts: { vatNumber?: string; intakeUrl?: string } = {}): MailMessage {
  const rows = itemRows(o);
  const text = [
    `Thank you, ${oneLine(o.customer_name ?? "")}. Your payment was received.`,
    `Order: ${o.ref}`,
    `Paid: ${o.paid_at ?? ""}`,
    "",
    rows.text,
    totals(o).text,
    ...(opts.vatNumber ? [`VAT registration: ${oneLine(opts.vatNumber)}`] : []),
    "",
    "Prices are starting prices for the listed scope; our team confirms the final scope and any difference with you.",
    ...(opts.intakeUrl ? ["", `Please tell us what we need to start: ${opts.intakeUrl}`] : []),
    "",
    "Our team will be in touch to start the work.",
    "Aiwa Media Group, Muscat, Oman",
  ].join("\n");
  const html = shell(
    "Receipt",
    `<p>Thank you, ${escapeHtml(oneLine(o.customer_name ?? ""))}. Your payment was received.</p><p>Order: <strong>${escapeHtml(o.ref)}</strong><br>Paid: ${escapeHtml(o.paid_at ?? "")}</p>` +
      `<table style="width:100%;border-collapse:collapse"><tr><th align="left">Item</th><th>Qty</th><th align="right">Total</th></tr>${rows.html}</table>` +
      totals(o).html +
      (opts.vatNumber ? `<p>VAT registration: ${escapeHtml(oneLine(opts.vatNumber))}</p>` : "") +
      `<p>Prices are starting prices for the listed scope; our team confirms the final scope and any difference with you.</p>` +
      (opts.intakeUrl ? `<p><a href="${escapeHtml(opts.intakeUrl)}"><strong>Tell us what we need to start</strong></a></p>` : "") +
      `<p>Our team will be in touch to start the work.<br>Aiwa Media Group, Muscat, Oman</p>`,
  );
  return { to: o.customer_email ?? "", subject: oneLine(`Receipt for order ${o.ref}`), text, html };
}

/** Sent to the team when Paymob reports a successful payment that does not match the stored order. The order is NOT booked. */
export function buildAlertEmail(to: string, o: OrderRow, txnId: string, got: { amountBaisa: number; currency: string }): MailMessage {
  const text = [
    `ATTENTION: a successful Paymob payment does not match order ${o.ref}.`,
    "The order was NOT booked and no receipt was sent.",
    "",
    `Order expects: ${formatOmr(o.total_baisa)} (${o.currency})`,
    `Paymob reports: ${got.amountBaisa} minor units, currency ${got.currency}`,
    `Paymob transaction: ${txnId}`,
    `Customer: ${oneLine(o.customer_name ?? "")} / ${oneLine(o.customer_email ?? "")} / ${oneLine(o.customer_phone ?? "")}`,
    "",
    "Check the Paymob dashboard, then book or refund by hand. If every payment shows this, the OMR amount unit is wrong (docs/shop-paymob-notes.md).",
  ].join("\n");
  const html = shell(`ATTENTION: payment mismatch for ${o.ref}`, `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>`);
  return { to, subject: oneLine(`ATTENTION: payment mismatch for ${o.ref}`), text, html };
}
