import { formatOmr } from "../../src/lib/shop/pricing";
import type { MailMessage } from "./mail";
import type { OrderItem, OrderRow } from "./orders";
import { renderRegisteredEmail } from "./email/registry";
import { emailBrand } from "./email/brand";
import { safeSiteUrl } from "./email/validation";
export { escapeHtml } from "./email/validation";

export const oneLine=(value:string)=>value.replace(/[\r\n\x00-\x1f\x7f]+/g," ").trim();
const cleanSubject=(value:string)=>value.replace(/[\r\n\x00-\x1f\x7f]+/g," ").trim().slice(0,150);
const lines=(o:OrderRow):OrderItem[] => JSON.parse(o.items_json) as OrderItem[];
const rows=(o:OrderRow)=>lines(o).map(i=>({title:i.title,quantity:i.qty,total:formatOmr(i.lineBaisa)}));
function date(o:OrderRow) { return o.paid_at??o.created_at; }
function assertPaid(o:OrderRow){
 if(o.status!=="paid" || !o.paid_at)throw new Error("receipt_requires_verified_payment");
}
export function buildWorkOrderEmail(o: OrderRow, to: string): MailMessage {
 assertPaid(o);
 const {text,html}=renderRegisteredEmail("work-order",{
  category:"NEW PAID WORK ORDER",headline:"A paid order, ready for the team.",
  intro:"A verified Paymob payment was recorded for this order. Review the requirements and begin fulfilment.",
  reference:o.ref,issuedAt:date(o),status:"Payment verified",tone:"operations",
  details:[
   {label:"Paid at",value:date(o)},
   {label:"Customer",value:o.customer_name??""},
   {label:"Customer email",value:o.customer_email??""},
   {label:"Customer telephone",value:o.customer_phone??""},
   {label:"Paymob transaction",value:o.paymob_txn_id??""},
  ],
  message:o.customer_note??"",orderLines:rows(o),subtotal:formatOmr(o.subtotal_baisa??o.total_baisa),vat:formatOmr(o.vat_baisa??0),total:formatOmr(o.total_baisa),
  purpose:"Internal fulfilment notification for a verified paid Aiwa website order.",
 });
 return {to,subject:cleanSubject("Work order "+o.ref),text,html,id:cleanSubject(o.ref)+"-work",sentAt:date(o),deliveryClass:"commerce"};
}
export function buildReceiptEmail(o: OrderRow, opts: {vatNumber?:string;intakeUrl?:string} = {}): MailMessage {
 assertPaid(o);
 const {text,html}=renderRegisteredEmail("payment-receipt",{
  category:"PAYMENT RECEIPT",headline:"Your project is moving forward.",
  intro:"Thank you, "+oneLine(o.customer_name??"")+". Your payment has been verified. Our team will be in touch about the next steps.",
  reference:o.ref,issuedAt:date(o),status:"Payment received",tone:"financial",
  details:[{label:"Payment date",value:date(o)},{label:"Paymob transaction",value:o.paymob_txn_id??""},...(opts.vatNumber?[{label:"VAT registration",value:oneLine(opts.vatNumber)}]:[])],
  orderLines:rows(o),subtotal:formatOmr(o.subtotal_baisa??o.total_baisa),vat:formatOmr(o.vat_baisa??0),total:formatOmr(o.total_baisa),
  notice:"Prices are starting prices for the listed scope; our team confirms the final scope and any difference with you.",
  primary:opts.intakeUrl && safeSiteUrl(opts.intakeUrl)?{label:"Tell us what we need to start",url:opts.intakeUrl}:{label:"Contact the team",url:emailBrand.contact},
  secondary:opts.intakeUrl && safeSiteUrl(opts.intakeUrl)?{label:"Contact the team",url:emailBrand.contact}:undefined,
  purpose:"You received this transactional receipt because a payment was verified for an order placed on the Aiwa Media Group website.",
 });
 return {to:o.customer_email??"",subject:cleanSubject("Receipt for order "+o.ref),text,html,id:cleanSubject(o.ref)+"-receipt",sentAt:date(o),deliveryClass:"commerce"};
}
/** The mismatch alert never implies a successful order or sends the customer a receipt. */
export function buildAlertEmail(to:string,o:OrderRow,txnId:string,got:{amountBaisa:number;currency:string}):MailMessage {
 const {text,html}=renderRegisteredEmail("payment-alert",{
  category:"PAYMENT EXCEPTION / MANUAL REVIEW",headline:"A payment requires investigation.",
  intro:"Paymob reported success, but its amount or currency differs from the stored order. The order was not booked and no receipt was issued.",
  reference:o.ref,issuedAt:o.created_at,status:"Mismatch — manual review required",tone:"warning",
  details:[
   {label:"Expected amount",value:formatOmr(o.total_baisa)+" ("+o.currency+")"},
   {label:"Reported amount",value:String(got.amountBaisa)+" minor units ("+got.currency+")"},
   {label:"Transaction reference",value:txnId},
   {label:"Customer",value:o.customer_name??""},
   {label:"Customer email",value:o.customer_email??""},
  ],
  notice:"Review the signed transaction in the Paymob dashboard, and reconcile or refund manually. Do not fulfil or issue a receipt until reconciled.",
  purpose:"Internal security and financial exception notice for a website payment.",
 });
 return {to,subject:cleanSubject("ATTENTION: payment mismatch for "+o.ref),text,html,id:cleanSubject(o.ref)+"-alert-"+txnId.replace(/[^A-Za-z0-9_-]/g,"_").slice(0,30),deliveryClass:"commerce"};
}
