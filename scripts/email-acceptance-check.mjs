import assert from "node:assert/strict";
import {register} from "node:module";
register("./ts-extless-loader.mjs",import.meta.url);
const {acceptanceMessage,acceptanceRecipients,transactionalTemplateIds}=await import("../functions/_lib/email/acceptance.ts");
const {handleAcceptance}=await import("../functions/api/email-acceptance.ts");
const {mime}=await import("../functions/_lib/smtp.ts");
const run="test-run-123",secret="x".repeat(48),ledger=new Map(),sent=[];
const db={prepare(sql){let args=[];return {bind(...a){args=a;return this},async all(){return {results:[...ledger].map(([id,status])=>({id,status,created_at:0}))}},async first(){if(sql.includes("FROM enquiry_mail"))return {total:3,complete:1,pending:1,exhausted:1};return ledger.has(args[0])?{status:ledger.get(args[0])}:null},async run(){if(sql.startsWith("INSERT")){if(ledger.has(args[0])||ledger.size>=44)return {meta:{changes:0}};ledger.set(args[0],"sending");return {meta:{changes:1}}}if(sql.startsWith("UPDATE"))ledger.set(args[0],sql.includes("uncertain")?"uncertain":"smtp-accepted");return {meta:{changes:1}}}}}};
const env={EMAIL_DB:db,SITE_ORIGIN:"https://aiwamediagroup.com",EMAIL_ENABLED:"true",SMTP_HOST:"aiwamail.com",SMTP_PORT:"465",SMTP_SECURE:"true",SMTP_USER:"website@aiwamediagroup.com",SMTP_PASSWORD:"fixture",EMAIL_FROM:"website@aiwamediagroup.com",EMAIL_REPLY_TO:acceptanceRecipients[1],EMAIL_INTERNAL_TO:acceptanceRecipients.join(","),EMAIL_TEST_TO:acceptanceRecipients.join(","),EMAIL_ACCEPTANCE_SECRET:secret};
const deliver=async(e,m)=>{assert.equal(e.EMAIL_TEST_TO,undefined);sent.push(m)};
const request=(body,token=secret,origin=env.SITE_ORIGIN)=>new Request(origin+"/api/email-acceptance",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+token},body:JSON.stringify(body)});
const sample={run,template:transactionalTemplateIds[0],recipient:acceptanceRecipients[0]};
assert.equal((await handleAcceptance(request(sample,"wrong"),env,deliver)).status,403);
assert.equal((await handleAcceptance(request(sample,secret,"https://preview.example.org"),env,deliver)).status,503);
assert.equal((await handleAcceptance(request({...sample,recipient:"outsider@example.org"}),env,deliver)).status,400);
assert.equal((await handleAcceptance(request({...sample,template:"unknown"}),env,deliver)).status,400);
assert.equal(sent.length,0);
for(const template of transactionalTemplateIds)for(const recipient of acceptanceRecipients){
 const m=acceptanceMessage(template,recipient,run);
 assert.equal(m.to,recipient);assert.equal(m.cc,undefined);assert.match(m.subject,/^\[TEST\]/);assert.ok(m.text.includes("TEST-"+run));assert.ok(m.html.includes("branding/email/aiwa-logo.png"));assert.match(mime(env.EMAIL_FROM,m),/multipart\/alternative/);
 const res=await handleAcceptance(request({run,template,recipient}),env,deliver);assert.equal(res.status,200);assert.equal((await res.json()).status,"smtp-accepted");
}
assert.equal(sent.length,22);
assert.equal((await (await handleAcceptance(request(sample),env,deliver)).json()).duplicate,true);
assert.equal(sent.length,22);
const bad={...sample,run:"failure-123"};
assert.equal((await handleAcceptance(request(bad),env,async()=>{throw Error("SMTP")})).status,502);
assert.equal((await (await handleAcceptance(request(bad),env,deliver)).json()).status,"uncertain");
assert.equal(sent.length,22);
console.log("EMAIL_ACCEPTANCE_PASS: 22 fixtures, authorization, duplicate and uncertain delivery");

assert.equal((await handleAcceptance(request({action:"health"},"wrong"),env,deliver)).status,403);
const health=await (await handleAcceptance(request({action:"health"}),env,deliver)).json();assert.equal(health.templates.length,11);assert.equal(health.recipients.length,2);assert.ok(!JSON.stringify(health).includes(secret));
const preview=await (await handleAcceptance(request({...sample,action:"preview"}),env,deliver)).json();assert.match(preview.subject,/^\[TEST\]/);assert.ok(preview.html);assert.ok(preview.text);
const history=await (await handleAcceptance(request({action:"history"}),env,deliver)).json();assert.equal(history.history.length,23);assert.equal(sent.length,22);
assert.equal((await handleAcceptance(request({...sample,action:"invalid"}),env,deliver)).status,400);

assert.equal((await handleAcceptance(request({action:"queue"},"wrong"),env,deliver)).status,403);
assert.deepEqual((await (await handleAcceptance(request({action:"queue"}),env,deliver)).json()).queue,{total:3,complete:1,pending:1,exhausted:1});
assert.equal((await (await handleAcceptance(request({action:"health"}),{...env,SMTP_PASSWORD:undefined},deliver)).json()).smtpConfigured,false);
assert.equal((await handleAcceptance(request({...sample,run:"no-smtp-123"}),{...env,SMTP_PASSWORD:undefined},deliver)).status,503);
assert.equal(sent.length,22);

const accessRequest=(token,body,origin=env.SITE_ORIGIN)=>new Request(env.SITE_ORIGIN+"/api/email-acceptance",{
 method:"POST",headers:{"content-type":"application/json","cf-access-jwt-assertion":token,origin},body:JSON.stringify(body)
});
const accessEnv={...env,EMAIL_ACCEPTANCE_SECRET:undefined};
const verify=async token=>token==="signed-operator";
assert.equal((await handleAcceptance(accessRequest("not-authorized",{action:"health"}),accessEnv,deliver,verify)).status,403);
assert.equal((await handleAcceptance(accessRequest("signed-operator",{action:"health"}),accessEnv,deliver,verify)).status,200,"signed Access works without browser password");
assert.equal((await handleAcceptance(accessRequest("signed-operator",{action:"health"},"https://evil.example"),accessEnv,deliver,verify)).status,403,"cross-origin browser request denied");
assert.equal((await handleAcceptance(accessRequest("signed-operator",{action:"preview",...sample}),accessEnv,deliver,verify)).status,200);
assert.equal((await handleAcceptance(accessRequest("signed-operator",{action:"send",...sample,run:"access-run-123"}),accessEnv,deliver,verify)).status,200);
assert.equal(sent.length,23,"Cloudflare identity route can send only fixed-recipient acceptance messages");
