import type { MailMessage } from "../mail";
import type { EnquiryPayload } from "./enquiries";
import { renderRegisteredEmail } from "./registry";
import type { EmailDetail } from "./types";
import { emailBrand } from "./brand";

export function buildInternalEnquiry(e:EnquiryPayload,reference:string,issuedAt:string,to:string):MailMessage {
 const details:EmailDetail[]=[
  {label:"Enquiry category",value:e.kind==="booking"?"Meeting request":e.kind},
  {label:"Customer",value:e.name},
  {label:"Customer email",value:e.email},
  {label:"Submitted",value:new Date(issuedAt).toUTCString()},
 ];
 if(e.meeting)details.push(
  {label:"Requested representative",value:e.meeting.agentName},
  {label:"Requested date",value:e.meeting.dayIso},
  {label:"Requested time",value:e.meeting.time+" · Muscat (UTC+4)"},
  {label:"Meeting topic",value:e.meeting.topic},
  ...(e.meeting.company?[{label:"Company",value:e.meeting.company}]:[]),
  ...(e.meeting.phone?[{label:"Telephone",value:e.meeting.phone}]:[]),
 );
 details.push({label:"Admission checks",value:"Turnstile, input validation, honeypot and rate-limit admission passed"});
 const booking=e.kind==="booking",msg=e.meeting?.note||e.message;
 const {text,html}=renderRegisteredEmail(booking?"internal-booking":"internal-enquiry",{
   category:booking?"MEETING REQUEST / TEAM":"WEBSITE LEAD / TEAM",
   headline:booking?"A new meeting request.":"A new conversation awaits.",
   intro:booking?"An appointment has been requested, but no calendar slot has been confirmed.":"A website enquiry was accepted and queued for team delivery.",
   reference,issuedAt,status:booking?"Pending confirmation":"New lead",
   details,message:msg,
   primary:{label:"Open Aiwa contact page",url:emailBrand.contact},
   purpose:"This is an internal notification about a website enquiry accepted by Aiwa Media Group.",
   tone:"operations",
 });
 return {to,subject:(booking?"Meeting requested":"New "+e.kind+" enquiry")+" · "+reference,text,html,id:reference+"-team",sentAt:issuedAt,replyTo:e.email};
}
