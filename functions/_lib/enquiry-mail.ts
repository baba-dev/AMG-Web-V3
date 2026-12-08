import type { Env } from "./types";
import { mailbox } from "./smtp";
import { sendMail, type SendMail } from "./mail";
import { escapeHtml, shell } from "./mail-templates";

const kinds = ["project","general","collaboration","careers","product"] as const;
type Kind = typeof kinds[number];
type Enquiry = { kind: Kind; name: string; email: string; message: string };
type Row = { id:string; payload:string; fingerprint:string; team_sent:number; customer_sent:number; attempts:number };
const json = (body:unknown,status=200) => Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const hash = async (s:string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,"0")).join("");
function field(x:unknown,max:number):string { return typeof x==="string" && x.length<=max ? x.trim() : ""; }
export function validateEnquiry(x:unknown):Enquiry|null {
  if (!x || typeof x!=="object" || Array.isArray(x)) return null;
  const v=x as Record<string,unknown>, kind=kinds.find(k=>k===v.kind), name=field(v.name,100), email=field(v.email,254), message=field(v.message,4000);
  return kind && name && !/[\r\n\x00]/.test(name) && mailbox(email) && message.length>=10 && !message.includes("\0") && !v.website ? {kind,name,email,message} : null;
}
function recipient(env:Env,kind:Kind) {
  return kind==="careers" ? env.EMAIL_CAREERS_TO : kind==="collaboration" ? env.EMAIL_COLLABORATION_TO : kind==="product" ? env.SHOP_ORDER_EMAIL : env.EMAIL_CONTACT_TO;
}
export async function processEnquiry(env:Env,id:string,mail:SendMail=sendMail):Promise<boolean> {
  const now=Date.now();
  const claim=await env.DB.prepare("UPDATE enquiry_mail SET lease_until=?, attempts=attempts+1 WHERE id=? AND lease_until<=? AND next_attempt<=? AND attempts<8 AND (team_sent=0 OR customer_sent=0)").bind(now+120000,id,now,now).run();
  if (claim.meta?.changes!==1) return false;
  try {
    const row=await env.DB.prepare("SELECT * FROM enquiry_mail WHERE id=?").bind(id).first<Row>();
    if (!row) throw new Error("enquiry_missing");
    const e=JSON.parse(row.payload) as Enquiry, to=recipient(env,e.kind);
    if (!to || !mailbox(to)) throw new Error("recipient_configuration");
    if (!row.team_sent) {
      const text = ["New "+e.kind+" enquiry", "Reference: "+id, "Name: "+e.name, "Email: "+e.email, "", e.message].join("\n");
      await mail(env,{to,replyTo:e.email,subject:"New Aiwa "+e.kind+" enquiry",text,html:shell("New enquiry", "<p>"+escapeHtml(text).replace(/\n/g,"<br>")+"</p>"),id:id+"-team"});
      await env.DB.prepare("UPDATE enquiry_mail SET team_sent=1 WHERE id=?").bind(id).run();
    }
    if (!row.customer_sent) {
      const text="Thank you, "+e.name+". Aiwa Media Group has received your enquiry. Our team will be in touch. Reference: "+id;
      await mail(env,{to:e.email,subject:"We received your enquiry",text,html:shell("Great things start with a conversation.", "<p>"+escapeHtml(text)+"</p>"),id:id+"-customer"});
      await env.DB.prepare("UPDATE enquiry_mail SET customer_sent=1, payload='' WHERE id=?").bind(id).run();
    }
    return true;
  } catch {
    console.error("enquiry_delivery_failed",id);
    await env.DB.prepare("UPDATE enquiry_mail SET next_attempt=? WHERE id=?").bind(now+60000,id).run();
    return false;
  } finally {
    await env.DB.prepare("UPDATE enquiry_mail SET lease_until=0 WHERE id=?").bind(id).run();
  }
}
export async function handleEnquiry(req:Request,env:Env,deps:{fetchImpl?:typeof fetch;mail?:SendMail}={}):Promise<Response> {
  if (env.EMAIL_ENABLED!=="true" || !env.TURNSTILE_SECRET_KEY || !env.DB) return json({error:"Online enquiries are unavailable. Please email us directly."},503);
  const origin=env.SITE_ORIGIN?.replace(/\/+$/,"");
  if (!origin || req.headers.get("origin")!==origin) return json({error:"Forbidden"},403);
  if (!/^application\/json(?:;|$)/i.test(req.headers.get("content-type")??"")) return json({error:"Unsupported content type"},415);
  const reader=req.body?.getReader(); if (!reader) return json({error:"Invalid request"},400);
  let raw="", size=0; const decoder=new TextDecoder();
  try { while(true){const part=await reader.read(); if(part.done)break; size+=part.value.length; if(size>20000){void reader.cancel();return json({error:"Request too large"},413);} raw+=decoder.decode(part.value,{stream:true});} raw+=decoder.decode(); } catch {return json({error:"Invalid request"},400);}
  let v:Record<string,unknown>; try{v=JSON.parse(raw);}catch{return json({error:"Invalid request"},400);}
  const e=validateEnquiry(v); if(!e)return json({error:"Check your enquiry details"},400);
  const id=field(v.id,36),token=field(v.token,2048);
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)||!token)return json({error:"Verification required"},400);
  const to=recipient(env,e.kind); if(!to||!mailbox(to))return json({error:"This enquiry type is unavailable"},503);
  const ip=req.headers.get("CF-Connecting-IP"); if(!ip)return json({error:"Verification required"},403);
  try {
    const result=await (deps.fetchImpl??fetch)("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token,remoteip:ip}),signal:AbortSignal.timeout(8000)});
    const verified=await result.json() as {success?:boolean;hostname?:string;action?:string};
    if(!result.ok||!verified.success||verified.hostname!==new URL(origin).hostname||verified.action!=="enquiry")return json({error:"Verification failed"},403);
    const now=Date.now(), fingerprint=await hash(JSON.stringify(e)), rateKey=await hash(env.TURNSTILE_SECRET_KEY+"|"+ip+"|"+Math.floor(now/3600000));
    const existing=await env.DB.prepare("SELECT * FROM enquiry_mail WHERE id=?").bind(id).first<Row>();
    if(existing && existing.fingerprint!==fingerprint)return json({error:"Reference conflict"},409);
    if(!existing){
      const rate=await env.DB.prepare("INSERT INTO enquiry_rate(rate_key,hits,created_at) VALUES(?,1,?) ON CONFLICT(rate_key) DO UPDATE SET hits=hits+1 WHERE hits<5").bind(rateKey,now).run();
      if(rate.meta?.changes!==1)return json({error:"Too many enquiries. Try again later."},429);
      await env.DB.prepare("INSERT OR IGNORE INTO enquiry_mail(id,fingerprint,rate_key,created_at,payload) VALUES(?,?,?,?,?)").bind(id,fingerprint,rateKey,now,JSON.stringify(e)).run();
      const stored=await env.DB.prepare("SELECT fingerprint FROM enquiry_mail WHERE id=?").bind(id).first<{fingerprint:string}>();
      if(stored?.fingerprint!==fingerprint)return json({error:"Reference conflict"},409);
    }
    const sent=await processEnquiry(env,id,deps.mail);
    const final=await env.DB.prepare("SELECT team_sent,customer_sent FROM enquiry_mail WHERE id=?").bind(id).first<Row>();
    return json({reference:id,status:sent||(final?.team_sent&&final?.customer_sent)?"sent":"queued"},sent||(final?.team_sent&&final?.customer_sent)?200:202);
  } catch {console.error("enquiry_request_failed",id);return json({error:"Unable to confirm receipt. Please try again."},503);}
}
