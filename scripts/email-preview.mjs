/** Offline fixture generation: does not send messages or use production data. */
import {register} from "node:module";
import {mkdir,writeFile} from "node:fs/promises";
register("./ts-extless-loader.mjs",import.meta.url);
const {renderRegisteredEmail,transactionalTemplateIds}=await import("../functions/_lib/email/registry.ts");
const stamp="2026-12-09T08:00:00.000Z",dir=new URL("../test-artifacts/email/",import.meta.url);
await mkdir(dir,{recursive:true});
for(const id of transactionalTemplateIds){
 const meeting=id.includes("booking"),payment=id.includes("payment")||id==="work-order";
 const result=renderRegisteredEmail(id,{
  category:id.toUpperCase().replaceAll("-"," "),headline:meeting?"Meeting request received.":payment?"A clear account of your transaction.":"Great things start with a conversation.",
  intro:meeting?"A meeting request has arrived, pending confirmation.":payment?"This example contains no real order or payment information.":"Thank you for contacting Aiwa Media Group.",
  reference:"AIWA-DEMO-2026",status:meeting?"Pending confirmation":id==="payment-alert"?"Manual review required":"Received",
  issuedAt:stamp,details:[{label:"Customer",value:"Alex Example · اسم تجريبي"},{label:"Email",value:"example@example.test"},...(meeting?[{label:"Requested time",value:"10 Dec 2026 · 14:00 Muscat UTC+4"}]:[])],
  message:"This is sanitized development-only sample content. No message has been sent.\nPlease contact us about the next steps.",
  ...(payment?{orderLines:[{title:"Creative consulting — sample",quantity:1,total:"OMR 25.000"}],total:"OMR 25.000"}:{}),
  notice:id==="payment-alert"?"MANUAL REVIEW: Example mismatch. No receipt issued.":meeting?"This request is not a confirmed appointment.":undefined,
  primary:{label:"Contact Aiwa",url:"https://aiwamediagroup.com/contact"},
  purpose:"This is a development-only sanitized fixture, not a delivered transactional email."
 });
 await Promise.all([writeFile(new URL(id+".html",dir),result.html,"utf8"),writeFile(new URL(id+".txt",dir),result.text,"utf8")]);
}
console.log("Email preview fixtures:",transactionalTemplateIds.length);
