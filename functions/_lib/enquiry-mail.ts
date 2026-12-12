import { bookingAgents, bookingDraft, nextWorkingDays, slotsFor, topics, type AgentId, type Topic } from "../../src/lib/booking";
import type { Env } from "./types";
import { mailbox } from "./smtp";
import { sendMail, mailReady, teamAddress, type MailMessage, type SendMail } from "./mail";
import { buildCustomerEnquiry, type EnquiryPayload } from "./email/enquiries";
import { buildInternalEnquiry } from "./email/internal";

const kinds = ["project","general","collaboration","careers","product","booking"] as const;
type Kind = typeof kinds[number];
type Enquiry = EnquiryPayload;
type Row = { id:string; payload:string; fingerprint:string; created_at:number; team_sent:number; customer_sent:number; attempts:number };
const json = (body:unknown,status=200) => Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const hash = async (s:string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
function field(x:unknown,max:number):string { return typeof x==="string" && x.length<=max ? x.trim() : ""; }
export function validateEnquiry(x:unknown):Enquiry|null {
  if (!x || typeof x!=="object" || Array.isArray(x)) return null;
  const v=x as Record<string,unknown>, kind=kinds.find(k=>k===v.kind), name=field(v.name,100), email=field(v.email,254), message=field(v.message,4000);
  if (kind === "booking") {
    const agent=bookingAgents.find(a=>a.id===v.agent), day=field(v.dayIso,10), time=field(v.time,5), topic=topics.find(t=>t===v.topic), now=new Date();
    if (!agent || !topic || !nextWorkingDays(now).some(d=>d.iso===day) || !slotsFor(day,now).some(s=>s.time===time)) return null;
    if (!name || /[\r\n\x00]/.test(name) || !mailbox(email) || v.website) return null;
    const tzRaw=field(v.tz,64); let tz="UTC";
    try { if(tzRaw){ new Intl.DateTimeFormat("en-GB",{timeZone:tzRaw}); tz=tzRaw; } } catch { /* unknown zone: fall back to UTC */ }
    const details=["Requested agent: "+agent.name,"Requested meeting (not confirmed): "+day+" "+time+" Muscat time (UTC+4)","Topic: "+topic,field(v.company,100)?"Company: "+field(v.company,100):"",field(v.phone,40)?"Phone: "+field(v.phone,40):"",field(v.note,500)?"Note: "+field(v.note,500):""].filter(Boolean).join("\n");
    return {kind,name,email,message:details,agent:agent.id,meeting:{agentName:agent.name,dayIso:day,time,topic,company:field(v.company,100),phone:field(v.phone,40),note:field(v.note,500),tz}};
  }
  return kind && name && !/[\r\n\x00]/.test(name) && mailbox(email) && message.length>=10 && !message.includes("\0") && !v.website ? {kind,name,email,message} : null;
}
/** A booking goes to the agent the visitor picked (never to a visitor-supplied address); the visitor is copied. */
function agentAddress(env:Partial<Env>,agent?:string):string|null {
  const to=bookingAgents.find(a=>a.id===agent)?.email;
  return to && mailbox(to) && to.toLowerCase()!==env.EMAIL_FROM?.toLowerCase() ? to : null;
}
const escapeHtml=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
/** The same message the review step shows, sent from the website mailbox to the agent with the visitor on Cc. */
export function buildBookingMail(e:Enquiry,reference:string,issuedAt:string,to:string):MailMessage {
  const m=e.meeting!;
  const draft=bookingDraft({agent:e.agent as AgentId,dayIso:m.dayIso,time:m.time,name:e.name,email:e.email,topic:m.topic as Topic,company:m.company,phone:m.phone,note:m.note},m.tz||"UTC");
  const text=draft.fullBody.replace(/\r\n/g,"\n");
  const clean=(s:string)=>s.replace(/[\x00-\x1f\x7f]/g," ");
  let subject=clean(draft.subject);
  if(new TextEncoder().encode(subject).length>200)subject=clean(bookingDraft({agent:e.agent as AgentId,dayIso:m.dayIso,time:m.time,name:Array.from(e.name).slice(0,30).join(""),email:e.email,topic:m.topic as Topic},m.tz||"UTC").subject);
  const html='<div style="white-space:pre-wrap;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#111">'+escapeHtml(text)+"</div>";
  return {to,cc:[e.email],replyTo:e.email,subject,text,html,id:reference+"-booking",sentAt:issuedAt};
}
function recipient(env:Env,kind:Kind,agent?:string) {
  if(kind==="booking")return bookingAgents.find(a=>a.id===agent)?.email;
  return kind==="careers" ? env.EMAIL_CAREERS_TO : kind==="collaboration" ? env.EMAIL_COLLABORATION_TO : kind==="product" ? env.SHOP_ORDER_EMAIL : env.EMAIL_CONTACT_TO;
}
export async function processEnquiry(env:Env,id:string,mail:SendMail=sendMail):Promise<boolean> {
  const db=env.EMAIL_DB; if(!db || env.EMAIL_ENABLED!=="true") return false;
  const now=Date.now();
  const lease=now+120000;
  const claim=await db.prepare("UPDATE enquiry_mail SET lease_until=?, attempts=attempts+1 WHERE id=? AND lease_until<=? AND next_attempt<=? AND attempts<8 AND (team_sent=0 OR customer_sent=0)").bind(lease,id,now,now).run();
  if (claim.meta?.changes!==1) return false;
  try {
    const row=await db.prepare("SELECT * FROM enquiry_mail WHERE id=?").bind(id).first<Row>();
    if (!row) throw new Error("enquiry_missing");
    const e=JSON.parse(row.payload) as Enquiry;
    if (e.kind==="booking") {
      const to=agentAddress(env,e.agent); if (!to) throw new Error("recipient_configuration");
      if (!row.team_sent) await mail(env,buildBookingMail(e,id,new Date(row.created_at).toISOString(),to));
      await db.prepare("UPDATE enquiry_mail SET team_sent=1, customer_sent=1, payload='' WHERE id=? AND lease_until=?").bind(id,lease).run();
      return true;
    }
    const team=teamAddress(env,recipient(env,e.kind,e.agent));
    if (!team) throw new Error("recipient_configuration");
    if (!row.team_sent) {
      const internal=buildInternalEnquiry(e,id,new Date(row.created_at).toISOString(),team.to);
      await mail(env,{...internal,...team});
      await db.prepare("UPDATE enquiry_mail SET team_sent=1 WHERE id=? AND lease_until=?").bind(id,lease).run();
    }
    if (!row.customer_sent) {
      const customer=buildCustomerEnquiry(e,id,new Date(row.created_at).toISOString(),env.EMAIL_REPLY_TO ?? team.to);
      await mail(env,customer);
      await db.prepare("UPDATE enquiry_mail SET customer_sent=1, payload='' WHERE id=? AND lease_until=?").bind(id,lease).run();
    }
    return true;
  } catch {
    console.error("enquiry_delivery_failed",id);
    await db.prepare("UPDATE enquiry_mail SET next_attempt=? WHERE id=? AND lease_until=?").bind(now+60000,id,lease).run();
    return false;
  } finally {
    await db.prepare("UPDATE enquiry_mail SET lease_until=0 WHERE id=? AND lease_until=?").bind(id,lease).run();
  }
}
export async function handleEnquiry(req:Request,env:Env,deps:{fetchImpl?:typeof fetch}={}):Promise<Response> {
  const db=env.EMAIL_DB;
  if (env.SITE_ORIGIN==="https://aiwamediagroup.com" && env.EMAIL_TEST_TO) return json({error:"Online enquiries are unavailable. Please email us directly."},503);
  if (!mailReady(env) || !env.TURNSTILE_SECRET_KEY || !db) return json({error:"Online enquiries are unavailable. Please email us directly."},503);
  const origin=env.SITE_ORIGIN?.replace(/\/+$/,"");
  if (!origin || new URL(req.url).origin!==origin || req.headers.get("origin")!==origin) return json({error:"Forbidden"},403);
  if (!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")??"")) return json({error:"Unsupported content type"},415);
  const reader=req.body?.getReader(); if (!reader) return json({error:"Invalid request"},400);
  let raw="", size=0; const decoder=new TextDecoder();
  try { while(true){const part=await reader.read(); if(part.done)break; size+=part.value.length; if(size>20000){void reader.cancel();return json({error:"Request too large"},413);} raw+=decoder.decode(part.value,{stream:true});} raw+=decoder.decode(); } catch {return json({error:"Invalid request"},400);}
  let v:Record<string,unknown>; try{v=JSON.parse(raw);}catch{return json({error:"Invalid request"},400);}
  const e=validateEnquiry(v); if(!e)return json({error:"Check your enquiry details"},400);
  if (e.kind==="booking" ? env.EMAIL_BOOKING_ENABLED!=="true" : env.EMAIL_ENQUIRY_ENABLED!=="true") return json({error:"Online enquiries are unavailable. Please email us directly."},503);
  const id=field(v.id,36),token=field(v.token,2048);
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)||!token)return json({error:"Verification required"},400);
  const team=e.kind==="booking"?agentAddress(env,e.agent):teamAddress(env,recipient(env,e.kind,e.agent)); if(!team)return json({error:"This enquiry type is unavailable"},503);
  const ip=req.headers.get("CF-Connecting-IP"); if(!ip)return json({error:"Verification required"},403);
  try {
    const result=await (deps.fetchImpl??fetch)("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token,remoteip:ip}),signal:AbortSignal.timeout(8000)});
    const verified=await result.json() as {success?:boolean;hostname?:string;action?:string};
    if(!result.ok||!verified.success||verified.hostname!==new URL(origin).hostname||verified.action!=="enquiry")return json({error:"Verification failed"},403);
    const now=Date.now(), fingerprint=await hash(env.TURNSTILE_SECRET_KEY+"|"+JSON.stringify(e)), rateKey=await hash(env.TURNSTILE_SECRET_KEY+"|"+ip+"|"+Math.floor(now/3600000));
    const existing=await db.prepare("SELECT * FROM enquiry_mail WHERE id=?").bind(id).first<Row>();
    if(existing && existing.fingerprint!==fingerprint)return json({error:"Reference conflict"},409);
    if(!existing){
      // Global budget limits distributed abuse; per-recipient budget prevents mail bombing.
      const globalKey=await hash("global|"+Math.floor(now/3600000));
      const recipientKey=await hash(env.TURNSTILE_SECRET_KEY+"|recipient|"+e.email.toLowerCase()+"|"+Math.floor(now/86400000));
      for(const [key,limit] of [[rateKey,5],[recipientKey,3],[globalKey,100]] as const){
        const rate=await db.prepare("INSERT INTO enquiry_rate(rate_key,hits,created_at) VALUES(?,1,?) ON CONFLICT(rate_key) DO UPDATE SET hits=hits+1 WHERE hits<?").bind(key,now,limit).run();
        if(rate.meta?.changes!==1)return json({error:"Too many enquiries. Try again later."},429);
      }
      await db.prepare("INSERT OR IGNORE INTO enquiry_mail(id,fingerprint,rate_key,created_at,payload) VALUES(?,?,?,?,?)").bind(id,fingerprint,rateKey,now,JSON.stringify(e)).run();
      const stored=await db.prepare("SELECT fingerprint FROM enquiry_mail WHERE id=?").bind(id).first<{fingerprint:string}>();
      if(stored?.fingerprint!==fingerprint)return json({error:"Reference conflict"},409);
    }
    const final=await db.prepare("SELECT team_sent,customer_sent,attempts FROM enquiry_mail WHERE id=?").bind(id).first<Row>();
    if(!final) return json({error:"Unable to confirm receipt"},503);
    if(final.team_sent&&final.customer_sent)return json({reference:id,status:"sent"});
    if(final.attempts>=8)return json({error:"Delivery requires assistance. Please email us directly.",reference:id},503);
    return json({reference:id,status:"queued"},202);
  } catch {console.error("enquiry_request_failed",id);return json({error:"Unable to confirm receipt. Please try again."},503);}
}
