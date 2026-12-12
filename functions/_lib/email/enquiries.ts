import type { MailMessage } from "../mail";
import { emailBrand } from "./brand";
import { renderRegisteredEmail } from "./registry";
import type { EmailDetail, EmailSpec } from "./types";
import { cleanText } from "./validation";

export type EnquiryCategory="project"|"general"|"booking"|"careers"|"collaboration"|"product";
export type MeetingDetails=Readonly<{ agentName:string; dayIso:string; time:string; topic:string; company?:string; phone?:string; note?:string; tz?:string }>;
export type EnquiryPayload=Readonly<{kind:EnquiryCategory;name:string;email:string;message:string;agent?:string;meeting?:MeetingDetails}>;

function customerDefinition(e:EnquiryPayload,reference:string,issuedAt:string,replyTo:string){
  const basics:EmailDetail[]=[
    {label:"Enquiry type",value:e.kind==="booking"?"Meeting request":e.kind.charAt(0).toUpperCase()+e.kind.slice(1)},
    {label:"Submitted",value:new Date(issuedAt).toUTCString()},
  ];
  const meeting=e.meeting;
  if(meeting)basics.push(
    {label:"Requested date",value:meeting.dayIso},
    {label:"Requested time",value:meeting.time+" · Muscat (UTC+4)"},
    {label:"Requested representative",value:meeting.agentName},
    {label:"Topic",value:meeting.topic},
    ...(meeting.company?[{label:"Company",value:meeting.company}]:[]),
    ...(meeting.phone?[{label:"Telephone",value:meeting.phone}]:[]),
  );
  const common={
    reference,issuedAt,details:basics,
    message:e.kind==="booking"?(meeting?.note||(!meeting?e.message:undefined)):e.message,
    contactEmail:replyTo,primary:{label:"Contact our team",url:emailBrand.contact},
    purpose:"You received this message because an enquiry or meeting request was submitted using the Aiwa Media Group website.",
  } satisfies Partial<EmailSpec>;
  switch(e.kind){
    case "booking":return {id:"booking-acknowledgement" as const,subject:"Your Aiwa meeting request · "+reference,spec:{...common,category:"MEETING REQUEST",headline:"A conversation worth having.",intro:"Hello "+cleanText(e.name,100)+". We have received your meeting request.",status:"Pending confirmation",notice:"Your meeting request has been received. Your appointment is not confirmed until our team replies.",tone:"meeting" as const}};
    case "careers":return {id:"careers-acknowledgement" as const,subject:"Application received · "+reference,spec:{...common,category:"CAREERS",headline:"Thank you for your interest in Aiwa.",intro:"Hello "+cleanText(e.name,100)+". We have received your application enquiry. Our team will review what you shared; this is not an interview or employment confirmation."}};
    case "collaboration":return {id:"collaboration-acknowledgement" as const,subject:"Collaboration enquiry received · "+reference,spec:{...common,category:"COLLABORATIONS",headline:"Good ideas travel further together.",intro:"Hello "+cleanText(e.name,100)+". We have received your collaboration proposal and will review it with the relevant team."}};
    case "product":return {id:"product-enquiry-acknowledgement" as const,subject:"Product enquiry received · "+reference,spec:{...common,category:"PRODUCTS & SERVICES",headline:"Let's find the right fit.",intro:"Hello "+cleanText(e.name,100)+". Your product or service enquiry has been received. This is not an order or purchase confirmation."}};
    case "project":return {id:"customer-enquiry" as const,subject:"Project enquiry received · "+reference,spec:{...common,category:"NEW PROJECT",headline:"Great things start with a conversation.",intro:"Hello "+cleanText(e.name,100)+". Thank you for sharing your project with Aiwa. Our team will review your brief and follow up.",secondary:{label:"Explore selected work",url:emailBrand.work}}};
    default:return {id:"customer-enquiry" as const,subject:"Enquiry received · "+reference,spec:{...common,category:"GENERAL ENQUIRY",headline:"Great things start with a conversation.",intro:"Hello "+cleanText(e.name,100)+". We have received your enquiry and will review it."}};
  }
}
export function buildCustomerEnquiry(e:EnquiryPayload,reference:string,issuedAt:string,replyTo:string):MailMessage {
  const {id,spec,subject}=customerDefinition(e,reference,issuedAt,replyTo);
  const rendered=renderRegisteredEmail(id,spec as EmailSpec);
  return {to:e.email,replyTo,subject,...rendered,id:reference+"-customer",sentAt:issuedAt};
}
