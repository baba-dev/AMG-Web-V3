import { processEnquiry } from "../_lib/enquiry-mail";
import type { Env } from "../_lib/types";
async function equal(a:string,b:string){const enc=new TextEncoder();const [x,y]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(a)),crypto.subtle.digest("SHA-256",enc.encode(b))]);let diff=0;const u=new Uint8Array(x),v=new Uint8Array(y);for(let i=0;i<u.length;i++)diff|=u[i]^v[i];return diff===0;}
export async function onRequestPost({request,env}:{request:Request;env:Env}){
 const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
 if(env.EMAIL_ENABLED!=="true"||!env.EMAIL_RETRY_SECRET||env.EMAIL_RETRY_SECRET.length<32)return reply({error:"Unavailable"},503);
 if(!await equal(request.headers.get("authorization")??"","Bearer "+env.EMAIL_RETRY_SECRET))return reply({error:"Forbidden"},403);
 const db=env.EMAIL_DB;if(!db)return reply({error:"Unavailable"},503);
 const now=Date.now();
 const rows=await db.prepare("SELECT id FROM enquiry_mail WHERE attempts<8 AND next_attempt<=? AND lease_until<=? AND (team_sent=0 OR customer_sent=0) ORDER BY created_at LIMIT 3").bind(now,now).all<{id:string}>();
 const results=await Promise.allSettled(rows.results.map(row=>processEnquiry(env,row.id)));const delivered=results.filter(r=>r.status==="fulfilled"&&r.value).length;
 const dead=await db.prepare("SELECT COUNT(*) AS n FROM enquiry_mail WHERE attempts>=8 AND (team_sent=0 OR customer_sent=0)").first<{n:number}>();
 await db.prepare("DELETE FROM enquiry_mail WHERE team_sent=1 AND customer_sent=1 AND created_at<?").bind(now-30*86400000).run();
 await db.prepare("DELETE FROM enquiry_rate WHERE created_at<?").bind(now-2*86400000).run();
 await db.prepare("UPDATE enquiry_mail SET payload='' WHERE attempts>=8 AND created_at<? AND lease_until<=?").bind(now-30*86400000,now).run();
 return reply({processed:rows.results.length,delivered,exhausted:dead?.n??0});
}
