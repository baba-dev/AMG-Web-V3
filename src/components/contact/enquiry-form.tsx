"use client";
import { type FormEvent } from "react";
import { useProjectEnquiry } from "../contact-project-context";
import { enquiryProjectName, enquiryInterests } from "@/lib/work/enquiry";
import { useMailSubmission } from "./use-mail-submission";
export function EnquiryForm(){
 const context=useProjectEnquiry();
 const {available,container,token,status,busy,done,submit:send}=useMailSubmission("enquiry");
 if(!available)return null;
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy||!token)return;
  const form=new FormData(event.currentTarget);
  const project=enquiryProjectName(context), interest=enquiryInterests.find(i=>i.id===context?.interest)?.label;
  const payload={kind:form.get("kind"),name:form.get("name"),email:form.get("email"),website:form.get("website"),message:[form.get("message"),project?"Portfolio reference: "+project:"",interest?"Area of interest: "+interest:""].filter(Boolean).join("\n")};
  await send(payload);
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
