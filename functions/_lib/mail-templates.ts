import { formatOmr } from "../../src/lib/shop/pricing";
import type { MailMessage } from "./mail";
import type { OrderItem, OrderRow } from "./orders";

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();
const items = (o: OrderRow): OrderItem[] => JSON.parse(o.items_json) as OrderItem[];

function itemRows(o: OrderRow) {
  const list = items(o);
  return {
    text: list.map(i => `- ${i.title} x ${i.qty}: ${formatOmr(i.lineBaisa)}`).join("\n"),
    html: list.map(i => `<tr><td>${escapeHtml(i.title)}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${escapeHtml(formatOmr(i.lineBaisa))}</td></tr>`).join(""),
  };
}

const shell = (title: string, body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#111"><h2>${escapeHtml(title)}</h2>${body}</div>`;

export function buildWorkOrderEmail(o: OrderRow, to: string): MailMessage {
  const rows = itemRows(o);
  const text = [
    `New paid order ${o.ref}`,
    `Paid: ${o.paid_at ?? ""}`,
    "",
    "Items:",
    rows.text,
    `Total: ${formatOmr(o.total_baisa)}`,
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
      `<p><strong>Total: ${escapeHtml(formatOmr(o.total_baisa))}</strong></p>` +
      `<p>Customer: ${escapeHtml(o.customer_name ?? "")}<br>Email: ${escapeHtml(o.customer_email ?? "")}<br>Phone: ${escapeHtml(o.customer_phone ?? "")}</p>` +
      `<p>Note:<br>${escapeHtml(o.customer_note ?? "").replace(/\n/g, "<br>")}</p><p>Paymob transaction: ${escapeHtml(o.paymob_txn_id ?? "")}</p>`,
  );
  return { to, subject: oneLine(`Work order ${o.ref}`), text, html };
}

export function buildReceiptEmail(o: OrderRow): MailMessage {
  const rows = itemRows(o);
  const text = [
    `Thank you, ${oneLine(o.customer_name ?? "")}. Your payment was received.`,
    `Order: ${o.ref}`,
    `Paid: ${o.paid_at ?? ""}`,
    "",
    rows.text,
    `Total: ${formatOmr(o.total_baisa)}`,
    "",
    "Our team will be in touch to start the work.",
    "Aiwa Media Group, Muscat, Oman",
  ].join("\n");
  const html = shell(
    "Receipt",
    `<p>Thank you, ${escapeHtml(oneLine(o.customer_name ?? ""))}. Your payment was received.</p><p>Order: <strong>${escapeHtml(o.ref)}</strong><br>Paid: ${escapeHtml(o.paid_at ?? "")}</p>` +
      `<table style="width:100%;border-collapse:collapse"><tr><th align="left">Item</th><th>Qty</th><th align="right">Total</th></tr>${rows.html}</table>` +
      `<p><strong>Total: ${escapeHtml(formatOmr(o.total_baisa))}</strong></p><p>Our team will be in touch to start the work.<br>Aiwa Media Group, Muscat, Oman</p>`,
  );
  return { to: o.customer_email ?? "", subject: oneLine(`Receipt for order ${o.ref}`), text, html };
}
