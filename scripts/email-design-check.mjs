import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const {renderRegisteredEmail,transactionalTemplateIds}=await import("../functions/_lib/email/registry.ts");
const {safeSiteUrl,escapeHtml}=await import("../functions/_lib/email/validation.ts");
const {buildCustomerEnquiry}=await import("../functions/_lib/email/enquiries.ts");
const {buildInternalEnquiry}=await import("../functions/_lib/email/internal.ts");
const {buildReceiptEmail,buildWorkOrderEmail,buildAlertEmail}=await import("../functions/_lib/mail-templates.ts");
const {mime}=await import("../functions/_lib/smtp.ts");
const {routeMail}=await import("../functions/_lib/mail.ts");
const stamp="2026-12-09T08:00:00.000Z",ref="7cf39da0-70c2-4a3e-a5d1-f11d327cc011";
const bad='<img src=x onerror=alert(1)> & " \u0633\u0644\u0627\u0645';
const common={name:"Mina",email:"mina@example.org",message:bad,kind:"general"};
assert.equal(escapeHtml('<&>"\''),"&lt;&amp;&gt;&quot;&#39;");
for(const v of ["javascript:alert(1)","https://evil.example.com","https://aiwamediagroup.com.evil.test","http://aiwamediagroup.com","https://aiwamediagroup.com:444/"]){assert.equal(safeSiteUrl(v),null);}
assert.equal(safeSiteUrl("https://aiwamediagroup.com/contact"),"https://aiwamediagroup.com/contact");
const samples=[];
for(const kind of ["general","project","careers","collaboration","product","booking"]){
 const e={...common,kind, ...(kind==="booking"?{meeting:{agentName:"Imaad",dayIso:"2026-12-10",time:"14:00",topic:"Project",note:bad}}:{})};
 const customer=buildCustomerEnquiry(e,ref,stamp,"imaad@aiwamediagroup.com");
 const internal=buildInternalEnquiry(e,ref,stamp,"imaad@aiwamediagroup.com");
 for(const m of [customer,internal]){
  assert.ok(m.html.includes('role="presentation"'));
  assert.match(m.html,/bgcolor="#ffffff"/);
  assert.ok(m.text.includes(ref));
  assert.ok(m.html.includes("&lt;img src=x onerror=alert(1)&gt;"));
  assert.ok(!m.html.includes("<img src=x"));
  assert.ok(m.html.includes("branding/email/aiwa-logo.png"));
  assert.ok(m.text.includes("Office 308"));
  assert.ok(m.html.includes("Aseel Business Center"));
  assert.equal(m.sentAt,stamp);
  assert.ok(m.html.length<250000);
 }
 assert.equal(customer.to,"mina@example.org");
 assert.equal(customer.replyTo,"imaad@aiwamediagroup.com");
 assert.equal(internal.replyTo,"mina@example.org");
 if(kind==="booking"){
   assert.match(customer.text,/not confirmed/);
   assert.match(customer.text,/UTC\+4/);
   assert.match(internal.text,/Imaad/);
 }
 samples.push(customer,internal);
}
const row={
 ref:"AIWA-AAAAAAAAAA",status:"paid",subtotal_baisa:11900,vat_baisa:600,total_baisa:12500,currency:"OMR",
 customer_name:"Mina",customer_email:"mina@example.org",customer_phone:"+96896138461",
 customer_note:bad,items_json:JSON.stringify([{id:"test",title:"Video & design",qty:2,lineBaisa:12500}]),
 paymob_intention_id:"int",paymob_order_id:"po",paymob_txn_id:"txn1",
 work_order_sent_at:null,receipt_sent_at:null,created_at:stamp,paid_at:stamp,
};
const receipt=buildReceiptEmail(row),work=buildWorkOrderEmail(row,"imaad@aiwamediagroup.com");
const prod={SITE_ORIGIN:"https://aiwamediagroup.com",EMAIL_TEST_TO:"imaad@aiwamediagroup.com,sameer@aiwamediagroup.com"};
assert.equal(receipt.deliveryClass,"commerce");
assert.equal(work.deliveryClass,"commerce");
assert.equal(routeMail(prod,receipt).to,"mina@example.org");
assert.deepEqual(routeMail(prod,work).cc,undefined);
assert.equal(routeMail({...prod,SITE_ORIGIN:"https://preview.aiwamediagroup.com"},receipt).to,"imaad@aiwamediagroup.com");
assert.equal(routeMail(prod,samples[0]).to,"imaad@aiwamediagroup.com");
assert.match(receipt.text,/OMR 12.500/);
assert.match(receipt.text,/Subtotal: OMR 11.900/);
assert.match(receipt.text,/VAT 5%: OMR 0.600/);
assert.match(work.text,/OMR 12.500/);
assert.ok(work.html.includes("&lt;img src=x onerror=alert(1)&gt;"));
assert.ok(!buildReceiptEmail(row,{intakeUrl:"https://evil.test/shop/intake"}).html.includes("evil.test"));
assert.ok(buildReceiptEmail(row,{intakeUrl:"https://aiwamediagroup.com/shop/intake?ref=AIWA-AAAAAAAAAA&t=abc"}).html.includes("intake?ref=AIWA-AAAAAAAAAA&amp;t=abc"));
assert.throws(()=>buildReceiptEmail({...row,status:"pending"}),/verified/);
assert.throws(()=>buildWorkOrderEmail({...row,paid_at:null}),/verified/);
const alert=buildAlertEmail("imaad@aiwamediagroup.com",row,"transaction-1",{amountBaisa:9500,currency:"OMR"});
assert.equal(alert.deliveryClass,"commerce");
assert.match(alert.text,/manual review/i);
assert.match(alert.text,/9500/);
assert.ok(!alert.html.includes("Payment received"));
const raw=mime("website@aiwamediagroup.com",samples[0]);
assert.match(raw,/multipart\/alternative/);
assert.match(raw,/Auto-Submitted: auto-generated/);
assert.match(raw,/Date: Wed, 09 Dec 2026 08:00:00 GMT/);
assert.match(raw,/Message-ID: <7cf39da0-70c2-4a3e-a5d1-f11d327cc011-customer@aiwamediagroup.com>/);
assert.throws(()=>mime("website@aiwamediagroup.com",{...samples[0],sentAt:"bad\na"}),/email_timestamp/);
assert.ok(transactionalTemplateIds.length>=10);
const fixture=renderRegisteredEmail("payment-alert",{
 category:"FINANCIAL",headline:"Manual review",intro:"Example",issuedAt:stamp,purpose:"Transactional test",notice:bad
});
assert.ok(fixture.html.includes("&lt;img src=x onerror=alert(1)&gt;"));
assert.ok(fixture.text.includes("Manual review"));
console.log("EMAIL_DESIGN_PASS",samples.length,"customer/internal fixtures; commerce + security templates");
