import { bookingAgents, nextWorkingDays, slotsFor, topics } from "../../src/lib/booking";
import type { Env } from "./types";
import { mailbox } from "./smtp";
import { sendMail, mailReady, teamAddress, type SendMail } from "./mail";
import { escapeHtml, shell } from "./mail-templates";

const kinds = ["project","general","collaboration","careers","product","booking"] as const;
type Kind = typeof kinds[number];
type Enquiry = { kind: Kind; name: string; email: string; message: string; agent?: string };
type Row = { id:string; payload:string; fingerprint:string; team_sent:number; customer_sent:number; attempts:number };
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
    const details=["Requested agent: "+agent.name,"Requested meeting (not confirmed): "+day+" "+time+" Muscat time (UTC+4)","Topic: "+topic,field(v.company,100)?"Company: "+field(v.company,100):"",field(v.phone,40)?"Phone: "+field(v.phone,40):"",field(v.note,500)?"Note: "+field(v.note,500):""].filter(Boolean).join("\n");
    return {kind,name,email,message:details,agent:agent.id};
  }
  return kind && name && !/[\r\n\x00]/.test(name) && mailbox(email) && message.length>=10 && !message.includes("\0") && !v.website ? {kind,name,email,message} : null;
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
    const e=JSON.parse(row.payload) as Enquiry, team=teamAddress(env,recipient(env,e.kind,e.agent));
    if (!team) throw new Error("recipient_configuration");
    if (!row.team_sent) {
      const text = ["New "+e.kind+" enquiry", "Reference: "+id, "Name: "+e.name, "Email: "+e.email, "", e.message].join("\n");
      await mail(env,{...team,replyTo:e.email,subject:"New Aiwa "+e.kind+" enquiry",text,html:shell("New enquiry", "<p>"+escapeHtml(text).replace(/\n/g,"<br>")+"</p>"),id:id+"-team"});
      await db.prepare("UPDATE enquiry_mail SET team_sent=1 WHERE id=? AND lease_until=?").bind(id,lease).run();
    }
    if (!row.customer_sent) {
      const text=e.kind==="booking" ? "Aiwa Media Group has received your meeting request. Your appointment is not confirmed until the team replies. Reference: "+id : "Aiwa Media Group has received your enquiry. Our team will be in touch. Reference: "+id;
      await mail(env,{to:e.email,replyTo:team.to,subject:"We received your enquiry",text,html:shell("Great things start with a conversation.", "<p>"+escapeHtml(text)+"</p>"),id:id+"-customer"});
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
  const team=teamAddress(env,recipient(env,e.kind,e.agent)); if(!team)return json({error:"This enquiry type is unavailable"},503);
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
