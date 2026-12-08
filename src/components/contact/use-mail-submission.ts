"use client";
import {useEffect,useRef,useState} from "react";
type Turnstile = {render:(el:HTMLElement,options:Record<string,unknown>)=>string;reset:(id:string)=>void;remove:(id:string)=>void};
const sitekey=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export function useMailSubmission(kind:"enquiry"|"booking"){
 const [available,setAvailable]=useState(false),[token,setToken]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
 const container=useRef<HTMLDivElement>(null),widget=useRef<string|null>(null),api=useRef<Turnstile|null>(null),inFlight=useRef(false),reference=useRef<{id:string;payload:string}|null>(null);
 useEffect(()=>{
  if(!sitekey)return;
  const controller=new AbortController();
  fetch("/api/enquiry-config",{signal:controller.signal,cache:"no-store"}).then(r=>r.ok?r.json():null).then(v=>{if(!controller.signal.aborted)setAvailable(v?.[kind]===true);}).catch(()=>{});
  return()=>controller.abort();
 },[kind]);
 useEffect(()=>{
  if(!available||!sitekey)return;
  let active=true;
  const failure=()=>{if(active){setToken("");setStatus("Verification unavailable. Please use the direct email option.");}};
  const render=()=>{const ts=(window as unknown as {turnstile?:Turnstile}).turnstile;if(!active||!ts||!container.current||widget.current)return;
    try{api.current=ts;widget.current=ts.render(container.current,{sitekey,action:"enquiry",callback:setToken,"expired-callback":()=>setToken(""),"error-callback":failure});}catch{failure();}};
  let script=document.querySelector<HTMLScriptElement>("script[data-aiwa-turnstile]");
  if(!script){script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;script.dataset.aiwaTurnstile="true";document.head.append(script);}
  script.addEventListener("load",render);script.addEventListener("error",failure);render();
  return()=>{active=false;script?.removeEventListener("load",render);script?.removeEventListener("error",failure);if(widget.current)api.current?.remove(widget.current);widget.current=null;};
 },[available]);
 async function submit(payload:Record<string,unknown>){
  if(inFlight.current||!token||done)return;
  const serialized=JSON.stringify(payload);
  if(reference.current?.payload!==serialized)reference.current={id:crypto.randomUUID(),payload:serialized};
  inFlight.current=true;setBusy(true);setStatus("");
  try{
   const response=await fetch("/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,id:reference.current.id,token}),signal:AbortSignal.timeout(15000)});
   const result=await response.json();
   if(!response.ok||!["sent","queued"].includes(result.status)||result.reference!==reference.current.id)throw new Error(typeof result.error==="string"?result.error:"Unable to confirm receipt. Please retry.");
   setDone(true);setStatus((kind==="booking"?"Meeting request received. Your appointment is not confirmed until our team replies.":result.status==="sent"?"Your enquiry has been sent.":"Your enquiry has been received and is awaiting email delivery.")+" Reference: "+result.reference);
  }catch(error){setStatus(error instanceof Error?error.message:"Unable to submit. Please try again.");}
  finally{inFlight.current=false;setBusy(false);setToken("");if(widget.current)api.current?.reset(widget.current);}
 }
 return {available,container,token,status,busy,done,submit};
}
