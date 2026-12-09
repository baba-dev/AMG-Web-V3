import { emailBrand as brand } from "./brand";
import type { EmailDetail, EmailAction } from "./types";
import { cleanText, escapeHtml as e, paragraph, safeLink } from "./validation";

const base = 'font-family:Arial,Helvetica,sans-serif;';
export function sectionLabel(label:string) {
  return '<p style="margin:0 0 12px;color:#655e74;font-size:12px;line-height:18px;letter-spacing:1.6px;font-weight:700;text-transform:uppercase;">'+e(label)+'</p>';
}
export function statusIndicator(value:string) {
  return '<p style="margin:0 0 22px;font-size:13px;line-height:21px;color:#302047;"><strong>Status:</strong> '+e(cleanText(value,160))+'</p>';
}
export function referenceCard(value:string) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:16px 0 24px;border-collapse:collapse;background-color:#f2edf7;border:1px solid #ded2e9;"><tr><td style="padding:14px 18px;color:#302047;font-size:12px;line-height:18px;">REFERENCE<br><strong style="font-family:Consolas,Monaco,monospace;font-size:15px;line-height:26px;overflow-wrap:anywhere;word-break:break-word;">'+e(value)+'</strong></td></tr></table>';
}
export function detailsTable(details:readonly EmailDetail[]) {
  if (!details.length)return "";
  return '<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #dfdbe3;background-color:#ffffff;">'+details.map(d=>'<tr><td style="padding:12px 14px;border-bottom:1px solid #e8e4eb;color:#655e74;font-size:13px;line-height:21px;vertical-align:top;width:36%;">'+e(d.label)+'</td><td style="padding:12px 14px;border-bottom:1px solid #e8e4eb;color:#211a2e;font-size:15px;line-height:23px;vertical-align:top;overflow-wrap:anywhere;word-break:break-word;">'+paragraph(d.value)+'</td></tr>').join("")+'</table>';
}
export function messagePanel(message:string){
  return '<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:18px 0;border-collapse:collapse;background-color:#f4f1f7;border-left:3px solid #7310be;"><tr><td style="padding:16px 18px;color:#211a2e;font-size:15px;line-height:24px;overflow-wrap:anywhere;word-break:break-word;">'+paragraph(message)+'</td></tr></table>';
}
export function actionLink(action:EmailAction,primary:boolean) {
  const url=safeLink(action.url); if(!url)return "";
  return '<a href="'+e(url)+'" style="display:inline-block;background-color:'+(primary?'#3e0d70':'#ffffff')+';color:'+(primary?'#ffffff':'#3e0d70')+';border:1px solid #3e0d70;font-size:14px;font-weight:700;line-height:20px;padding:13px 19px;margin:0 10px 10px 0;text-decoration:none;">'+e(action.label)+'</a>';
}
export function financialLines(lines:readonly Readonly<{title:string;quantity:number;total:string}>[],total:string,subtotal?:string,vat?:string){
  const rows=lines.map(l=>'<tr><td style="padding:12px 8px;border-bottom:1px solid #e8e4eb;color:#211a2e;font-size:14px;line-height:22px;">'+e(l.title)+'</td><td align="center" style="padding:12px 6px;border-bottom:1px solid #e8e4eb;color:#211a2e;font-size:14px;">'+l.quantity+'</td><td align="right" style="padding:12px 8px;border-bottom:1px solid #e8e4eb;color:#211a2e;font-size:14px;white-space:nowrap;">'+e(l.total)+'</td></tr>').join("");
  const sumRows=[...(subtotal?[["Subtotal",subtotal]]:[]),...(vat?[["VAT 5%",vat]]:[]),["Total",total]].map(([label,value])=>'<tr><td colspan="2" style="padding:10px 8px;color:#211a2e;font-size:15px;font-weight:700;">'+e(label)+'</td><td align="right" style="padding:10px 8px;color:#211a2e;font-size:15px;font-weight:700;white-space:nowrap;">'+e(value)+'</td></tr>').join("");
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background-color:#ffffff;"><tr><th align="left" style="padding:10px 8px;background:#f2edf7;color:#302047;font-size:12px;">ITEM</th><th align="center" style="padding:10px 6px;background:#f2edf7;color:#302047;font-size:12px;">QTY</th><th align="right" style="padding:10px 8px;background:#f2edf7;color:#302047;font-size:12px;">LINE TOTAL</th></tr>'+rows+sumRows+'</table>';
}
export function footer(purpose:string,year:number,contactEmail?:string){
  const contact=contactEmail&&/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(contactEmail)?contactEmail:"imaad@aiwamediagroup.com";
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background-color:#f1eef4;"><tr><td style="padding:28px 32px 30px;color:#494253;'+base+'font-size:12px;line-height:21px;">'
    +'<strong style="color:#231534;font-size:14px;">Aiwa Media Group</strong><br>'+e(brand.tagline)+'<br>'
    +'Operated by '+e(brand.legalName)+'<br>'+brand.address.map(e).join('<br>')+'<br>'
    +'<a href="'+brand.telephoneHref+'" style="color:#3e0d70;text-decoration:underline;">'+e(brand.telephone)+'</a>'
    +' &nbsp;·&nbsp; <a href="mailto:'+e(contact)+'" style="color:#3e0d70;text-decoration:underline;">'+e(contact)+'</a><br>'
    +'<a href="'+brand.website+'" style="color:#3e0d70;text-decoration:underline;">Website</a> &nbsp;·&nbsp; <a href="'+brand.contact+'" style="color:#3e0d70;text-decoration:underline;">Contact</a> &nbsp;·&nbsp; <a href="'+brand.privacy+'" style="color:#3e0d70;text-decoration:underline;">Privacy notes</a><br>'
    +brand.socials.map(s=>'<a href="'+e(s.url)+'" style="color:#3e0d70;text-decoration:underline;margin-right:12px;">'+e(s.label)+'</a>').join(' &nbsp;·&nbsp; ')
    +'<p style="margin:18px 0 0;color:#655e74;font-size:12px;line-height:19px;">'+e(purpose)+'</p>'
    +'<p style="margin:12px 0 0;color:#655e74;font-size:12px;">© '+year+' Aiwa Media Group. All rights reserved.</p></td></tr></table>';
}
