import type { Env } from "../_lib/types";
import { mailReady, sendMail, type SendMail } from "../_lib/mail";
import { acceptanceMessage, acceptanceRecipients, transactionalTemplateIds } from "../_lib/email/acceptance";
import { verifyAccessJwt } from "../_lib/email/access-auth";

const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow"}});
async function equal(a:string,b:string){
 const enc=new TextEncoder(),[x,y]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(a)),crypto.subtle.digest("SHA-256",enc.encode(b))]);
 let diff=0;const u=new Uint8Array(x),v=new Uint8Array(y);for(let i=0;i<u.length;i++)diff|=u[i]^v[i];return diff===0;
}
export async function handleAcceptance(request:Request,env:Env,deliver:SendMail=sendMail,verifyJwt:typeof verifyAccessJwt=verifyAccessJwt){
 const db=env.EMAIL_DB;
 if(new URL(request.url).origin!=="https://aiwamediagroup.com"||env.SITE_ORIGIN!=="https://aiwamediagroup.com"||!db)return reply({error:"Unavailable"},503);
 const origin=request.headers.get("origin");
 if(origin&&origin!=="https://aiwamediagroup.com")return reply({error:"Forbidden"},403);
 const credential=env.EMAIL_ACCEPTANCE_SECRET;
 const passwordOk=typeof credential==="string"&&credential.length>=32&&await equal(request.headers.get("authorization")??"","Bearer "+credential);
 const jwt=request.headers.get("cf-access-jwt-assertion");
 if(!passwordOk&&(!jwt||!await verifyJwt(jwt)))return reply({error:"Forbidden"},403);
 if(!/^application\/json(?:;|$)/i.test(request.headers.get("content-type")??""))return reply({error:"Unsupported content type"},415);
 const reader=request.body?.getReader();if(!reader)return reply({error:"Invalid request"},400);
 let raw="",size=0;const decoder=new TextDecoder();
 try{while(true){const p=await reader.read();if(p.done)break;size+=p.value.length;if(size>1024){void reader.cancel();return reply({error:"Too large"},413);}raw+=decoder.decode(p.value,{stream:true});}raw+=decoder.decode();}catch{return reply({error:"Invalid request"},400);}
 let v:Record<string,unknown>;try{v=JSON.parse(raw);if(!v||typeof v!=="object"||Array.isArray(v))throw Error();}catch{return reply({error:"Invalid request"},400);}
 if(v.action==="health")return reply({smtpConfigured:mailReady(env),templates:transactionalTemplateIds,recipients:acceptanceRecipients,publicEnquiry:env.EMAIL_ENQUIRY_ENABLED==="true",publicBooking:env.EMAIL_BOOKING_ENABLED==="true",testRouting:Boolean(env.EMAIL_TEST_TO)});
 if(v.action==="queue"){
  try{
   const counts=await db.prepare("SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN team_sent=1 AND customer_sent=1 THEN 1 ELSE 0 END),0) AS complete, COALESCE(SUM(CASE WHEN (team_sent=0 OR customer_sent=0) AND attempts<8 THEN 1 ELSE 0 END),0) AS pending, COALESCE(SUM(CASE WHEN (team_sent=0 OR customer_sent=0) AND attempts>=8 THEN 1 ELSE 0 END),0) AS exhausted FROM enquiry_mail").first();
   return reply({queue:counts});
  }catch{return reply({error:"Queue metrics unavailable"},503);}
 }
 if(v.action==="history"){
  try{
   await db.prepare("CREATE TABLE IF NOT EXISTS email_acceptance (id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, status TEXT NOT NULL)").run();
   const result=await db.prepare("SELECT id,created_at,status FROM email_acceptance ORDER BY created_at DESC LIMIT 100").all();
   return reply({history:result.results});
  }catch{return reply({error:"History unavailable"},503);}
 }
 const id=transactionalTemplateIds.find(x=>x===v.template),to=acceptanceRecipients.find(x=>x===v.recipient),run=v.run;
 if(!id||!to||typeof run!=="string"||!/^[a-zA-Z0-9-]{8,40}$/.test(run))return reply({error:"Invalid test selection"},400);
 if(v.action==="preview"){
  const message=acceptanceMessage(id,to,run);
  return reply({subject:message.subject,html:message.html,text:message.text});
 }
 if(v.action!==undefined&&v.action!=="send")return reply({error:"Invalid action"},400);
 if(!mailReady(env))return reply({error:"SMTP configuration unavailable"},503);
 const key=run+":"+id+":"+to;
 try{
  await db.prepare("CREATE TABLE IF NOT EXISTS email_acceptance (id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, status TEXT NOT NULL)").run();
  const old=await db.prepare("SELECT status FROM email_acceptance WHERE id=?").bind(key).first<{status:string}>();
  if(old)return reply({run,template:id,recipient:to,status:old.status,duplicate:true});
  const claim=await db.prepare("INSERT OR IGNORE INTO email_acceptance(id,created_at,status) SELECT ?,?, 'sending' WHERE (SELECT COUNT(*) FROM email_acceptance WHERE created_at>?)<44").bind(key,Date.now(),Date.now()-86400000).run();
  if(claim.meta?.changes!==1)return reply({error:"Duplicate or daily test budget exhausted"},429);
  try{
   // Explicit test recipient; do not use the public enquiry redirect or commerce bypass.
   await deliver({...env,EMAIL_TEST_TO:undefined},acceptanceMessage(id,to,run));
  }catch{
   await db.prepare("UPDATE email_acceptance SET status='uncertain' WHERE id=?").bind(key).run();
   return reply({run,template:id,recipient:to,status:"uncertain"},502);
  }
  await db.prepare("UPDATE email_acceptance SET status='smtp-accepted' WHERE id=?").bind(key).run();
  return reply({run,template:id,recipient:to,status:"smtp-accepted"});
 }catch{return reply({error:"Test ledger unavailable; verify inbox before retrying"},503);}
}

export const onRequestPost=({request,env}:{request:Request;env:Env})=>handleAcceptance(request,env);
