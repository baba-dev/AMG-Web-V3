"use client";

import { useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { aiwaWhatsAppHref } from "@/lib/aiwa-presence";
import { enquiryEmailHref, enquiryInterests, enquiryProjectName, parseEnquiryContext } from "@/lib/work/enquiry";
import { emitEnquiryIntent } from "@/components/work-enquiry-link";

const subscribe = (notify:()=>void) => {
  window.addEventListener("popstate",notify);
  window.addEventListener("pageshow",notify);
  return ()=>{window.removeEventListener("popstate",notify);window.removeEventListener("pageshow",notify);};
};
const snapshot = ()=>window.location.search;
const serverSnapshot = ()=>"";

export function useProjectEnquiry() {
  return parseEnquiryContext(useSyncExternalStore(subscribe,snapshot,serverSnapshot));
}

export function ContactProjectPrimary() {
  const context = useProjectEnquiry();
  return <a href={enquiryEmailHref(context)} className="contact-intro__primary"
    onClick={()=>emitEnquiryIntent("email_intent",context,"contact-intro")}>LET&apos;S TALK <ArrowUpRight size={27} strokeWidth={1.5} aria-hidden="true"/></a>;
}

export function ContactProjectContext() {
  const context = useProjectEnquiry();
  if (!context) return null;
  const project = enquiryProjectName(context);
  const interest = enquiryInterests.find(item=>item.id===context.interest);
  return <aside className="contact-project-context" aria-label="Your project enquiry">
    <div><span className="contact-enquiries__kicker">YOUR ENQUIRY</span>
      <h3>{project ? "Inspired by " + project : interest?.label ?? "Let’s start a project"}</h3>
      {project && interest && <p>{interest.label}</p>}
      <p>We’ll include this reference in your email draft. You can edit it before sending.</p>
    </div>
    <div className="contact-project-context__actions">
      <a href={aiwaWhatsAppHref} target="_blank" rel="noopener noreferrer"
        onClick={()=>emitEnquiryIntent("whatsapp_intent",context,"contact-context")}>CHAT ON WHATSAPP <ArrowUpRight size={17} aria-hidden="true"/></a>
      {/* Native navigation also clears context on direct entry without JS routing assumptions. */}
      <a href="/contact#enquiries">CLEAR REFERENCE <ArrowUpRight size={17} aria-hidden="true"/></a>
    </div>
  </aside>;
}
