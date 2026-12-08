"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { enquiryHref, type EnquiryContext } from "@/lib/work/enquiry";

/** A local measurement contract only. No storage, tracking request or
 * provider is introduced. A host may subscribe after consent/configuration. */
export function emitEnquiryIntent(action: "enquiry_open" | "email_intent" | "whatsapp_intent", context: EnquiryContext | null, placement: string) {
  window.dispatchEvent(new CustomEvent("aiwa:enquiry-intent", {
    detail: { action, origin: context?.origin ?? "contact", project: context?.project, interest: context?.interest, placement },
  }));
}

export function WorkEnquiryLink({context,placement,className,children}:{
  context:EnquiryContext; placement:string; className?:string; children:ReactNode;
}) {
  return <Link href={enquiryHref(context)} className={className}
    data-enquiry-origin={context.origin} data-enquiry-placement={placement}
    onClick={()=>emitEnquiryIntent("enquiry_open",context,placement)}>{children}</Link>;
}
