import { emailBrand } from "./brand";
import { actionLink, detailsTable, financialLines, footer, messagePanel, referenceCard, sectionLabel, statusIndicator } from "./components";
import type { EmailSpec, RenderedEmail } from "./types";
import { cleanText, escapeHtml as e, yearOf } from "./validation";

export function renderEmail(spec: EmailSpec): RenderedEmail {
  const year=yearOf(spec.issuedAt);
  const details=(spec.details??[]).filter(d=>d.value.trim().length>0);
  const safeIntro=cleanText(spec.intro),safeHeadline=cleanText(spec.headline,160);
  const text=[
    emailBrand.name+" — "+emailBrand.tagline,
    spec.category.toUpperCase(),
    safeHeadline,
    "",
    safeIntro,
    spec.status ? "Status: "+spec.status : "",
    spec.reference ? "Reference: "+spec.reference : "",
    ...details.map(d=>d.label+": "+cleanText(d.value)),
    spec.message ? "\n"+cleanText(spec.message) : "",
    spec.orderLines?.length ? "\nItems:\n"+spec.orderLines.map(l=>l.title+" × "+l.quantity+": "+l.total).join("\n") : "",
    spec.subtotal ? "Subtotal: "+spec.subtotal : "",
    spec.vat ? "VAT 5%: "+spec.vat : "",
    spec.total ? "Total: "+spec.total : "",
    spec.notice ? "\nImportant: "+cleanText(spec.notice) : "",
    spec.primary ? spec.primary.label+": "+spec.primary.url : "",
    spec.secondary ? spec.secondary.label+": "+spec.secondary.url : "",
    "",
    "Reply to this email to contact our team.",
    emailBrand.name,
    "Operated by "+emailBrand.legalName,
    emailBrand.address.join(", "),
    emailBrand.telephone+" · "+(spec.contactEmail??"imaad@aiwamediagroup.com"),
    emailBrand.website,
    emailBrand.privacy,
    ...emailBrand.socials.map(s=>s.label+": "+s.url),
    spec.purpose,
    "© "+year+" Aiwa Media Group",
  ].filter(Boolean).join("\n");
  const actions=[spec.primary ? actionLink(spec.primary,true):"",spec.secondary? actionLink(spec.secondary,false):""].filter(Boolean).join("");
  const preheader=e(cleanText(spec.intro,120));
  const content=
    sectionLabel(spec.category)
    +'<h1 style="font-size:30px;line-height:36px;letter-spacing:-0.6px;font-weight:700;margin:0 0 18px;color:#211a2e;">'+e(safeHeadline)+'</h1>'
    +'<p style="margin:0 0 22px;color:#30273f;font-size:16px;line-height:26px;">'+e(safeIntro)+'</p>'
    +(spec.status?statusIndicator(spec.status):"")
    +(spec.reference?referenceCard(spec.reference):"")
    +(details.length?detailsTable(details):"")
    +(spec.message?messagePanel(spec.message):"")
    +(spec.orderLines?.length?financialLines(spec.orderLines,spec.total??"",spec.subtotal,spec.vat):"")
    +(spec.notice?messagePanel(spec.notice):"")
    +(actions?'<div style="padding-top:22px;">'+actions+'</div>':"")
    +'<p style="margin:22px 0 0;color:#5f566b;font-size:14px;line-height:22px;">Questions? Reply to this message and our team will receive it.</p>';
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">'
   +'<style>@media only screen and (max-width:640px){.aiwa-outer{width:100%!important}.aiwa-pad{padding:28px 22px!important}.aiwa-logo{width:220px!important;height:auto!important}}@media (prefers-color-scheme:dark){.aiwa-bg{background-color:#14101c!important}.aiwa-panel{background-color:#ffffff!important}}</style></head>'
   +'<body style="margin:0!important;padding:0!important;background-color:#eae5ef;color:#211a2e;">'
   +'<div style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;mso-hide:all;">'+preheader+'</div>'
   +'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="aiwa-bg" bgcolor="#eae5ef" style="width:100%;border-collapse:collapse;background-color:#eae5ef;"><tr><td align="center" style="padding:30px 12px;">'
   +'<!--[if mso]><table role="presentation" width="620" cellpadding="0" cellspacing="0"><tr><td><![endif]-->'
   +'<table role="presentation" width="620" class="aiwa-outer" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;border-collapse:collapse;background-color:#ffffff;">'
   +'<tr><td class="aiwa-panel" bgcolor="#ffffff" style="background-color:#ffffff;padding:28px 32px 24px;border-bottom:3px solid #7414bb;">'
   +'<img class="aiwa-logo" src="'+emailBrand.logo+'" alt="Aiwa Media Group" width="240" height="86" style="display:block;width:240px;height:86px;max-width:100%;border:0;outline:none;text-decoration:none;color:#3e0d70;font-weight:bold;font-size:18px;">'
   +'<p style="margin:8px 0 0;color:#4b2a6f;font-family:Arial,Helvetica,sans-serif;font-weight:700;letter-spacing:2px;font-size:10px;line-height:17px;">'+e(emailBrand.tagline)+'</p></td></tr>'
   +'<tr><td class="aiwa-panel aiwa-pad" bgcolor="#ffffff" style="padding:36px 32px 34px;background-color:#ffffff;font-family:Arial,Helvetica,sans-serif;">'+content+'</td></tr>'
   +'<tr><td>'+footer(spec.purpose,year,spec.contactEmail)+'</td></tr></table>'
   +'<!--[if mso]></td></tr></table><![endif]-->'
   +'</td></tr></table></body></html>';
  return {text,html};
}
