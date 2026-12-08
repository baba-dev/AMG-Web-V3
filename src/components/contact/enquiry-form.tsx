"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useProjectEnquiry } from "../contact-project-context";
import { enquiryProjectName, enquiryInterests } from "@/lib/work/enquiry";
type Turnstile = { render: (el:HTMLElement, options:Record<string,unknown>)=>string; reset:(id:string)=>void; remove:(id:string)=>void };
const sitekey=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export function EnquiryForm(){
 const context=useProjectEnquiry(), container=useRef<HTMLDivElement>(null), widget=useRef<string|null>(null), api=useRef<Turnstile|null>(null);
 const [token,setToken]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
 const reference=useRef<{id:string;payload:string}|null>(null);
 useEffect(()=>{
  if(!sitekey)return;
  let active=true;
  const render=()=>{const ts=(window as unknown as {turnstile?:Turnstile}).turnstile;if(!active||!ts||!container.current||widget.current)return;
    api.current=ts;widget.current=ts.render(container.current,{sitekey,action:"enquiry",callback:setToken,"expired-callback":()=>setToken(""),"error-callback":()=>{setToken("");setStatus("Verification unavailable. Please email us directly.");}});};
  let script=document.querySelector<HTMLScriptElement>("script[data-aiwa-turnstile]");
  if(!script){script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;script.dataset.aiwaTurnstile="true";document.head.append(script);}
  script.addEventListener("load",render);render();
  return()=>{active=false;script?.removeEventListener("load",render);if(widget.current)api.current?.remove(widget.current);widget.current=null;};
 },[]);
 if(!sitekey)return null;
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy||!token)return;
  const form=new FormData(event.currentTarget);
  const project=enquiryProjectName(context), interest=enquiryInterests.find(i=>i.id===context?.interest)?.label;
  const payload={kind:form.get("kind"),name:form.get("name"),email:form.get("email"),website:form.get("website"),message:[form.get("message"),project?"Portfolio reference: "+project:"",interest?"Area of interest: "+interest:""].filter(Boolean).join("\n")};
  const serialized=JSON.stringify(payload);
  if(reference.current?.payload!==serialized)reference.current={id:crypto.randomUUID(),payload:serialized};
  setBusy(true);setStatus("");
  try{
   const response=await fetch("/api/enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,id:reference.current.id,token})});
   const result=await response.json();
   if(!response.ok)throw new Error(typeof result.error==="string"?result.error:"Unable to submit.");
   setDone(true);setStatus((result.status==="sent"?"Your enquiry has been sent.":"Your enquiry has been received and is awaiting email delivery.")+" Reference: "+result.reference);
  }catch(error){setStatus(error instanceof Error?error.message:"Unable to submit. Please try again.");}
  finally{setBusy(false);setToken("");if(widget.current)api.current?.reset(widget.current);}
 }
 return <section id="send-enquiry" className="contact-mail-form" aria-labelledby="send-enquiry-title">
  <h3 id="send-enquiry-title">SEND US YOUR BRIEF.</h3><p>Tell us what you have in mind, or use the direct email links above.</p>
  {!done&&<form onSubmit={submit}>
   <label>Enquiry type<select name="kind" defaultValue={context?"project":"general"}><option value="project">New project</option><option value="general">General enquiry</option><option value="collaboration">Collaboration</option><option value="careers">Careers</option><option value="product">Product enquiry</option></select></label>
   <label>Name<input name="name" autoComplete="name" required maxLength={100}/></label>
   <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
   <label>Message<textarea name="message" required minLength={10} maxLength={3500} rows={6}/></label>
   <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
   <p>We use your details to respond to this enquiry. <a href="/legal/privacy">Privacy policy</a>.</p>
   <div ref={container}/><button type="submit" disabled={busy||!token}>{busy?"SENDING…":"SEND ENQUIRY"}</button>
  </form>}
  <p role="status" aria-live="polite">{status}</p>
 </section>;
}
