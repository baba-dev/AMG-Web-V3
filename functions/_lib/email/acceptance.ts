import { renderRegisteredEmail, transactionalTemplateIds, type TransactionalTemplateId } from "./registry";
import { buildCustomerEnquiry, type EnquiryPayload } from "./enquiries";
import { buildInternalEnquiry } from "./internal";
import type { MailMessage } from "../mail";

export const acceptanceRecipients = ["sameer@aiwamediagroup.com","imaad@aiwamediagroup.com"] as const;
export { transactionalTemplateIds };
export function acceptanceMessage(id:TransactionalTemplateId, to:typeof acceptanceRecipients[number], run:string):MailMessage {
 const stamp=new Date().toISOString(), reference="TEST-"+run, replyTo="imaad@aiwamediagroup.com";
 const kinds:Partial<Record<TransactionalTemplateId,EnquiryPayload["kind"]>>={
  "customer-enquiry":"project","internal-enquiry":"project","booking-acknowledgement":"booking","internal-booking":"booking","careers-acknowledgement":"careers","collaboration-acknowledgement":"collaboration","product-enquiry-acknowledgement":"product"
 };
 const kind=kinds[id];
 let message:MailMessage;
 if(kind){
  const e:EnquiryPayload={kind,name:"TEST — Alex Example",email:to,message:"Synthetic acceptance test only. No action required.",...(kind==="booking"?{meeting:{agentName:"Example representative",dayIso:stamp.slice(0,10),time:"14:00",topic:"Design consultation",note:"TEST ONLY — no appointment"}}:{})};
  message=id.startsWith("internal-")?buildInternalEnquiry(e,reference,stamp,to):buildCustomerEnquiry(e,reference,stamp,replyTo);
 }else{
  const financial=id!=="intake-notification";
  message={to,subject:id,...renderRegisteredEmail(id,{
   category:"TEST ONLY · "+id.toUpperCase(),headline:"Email acceptance test",intro:"Synthetic sample. No real order, payment or intake exists.",reference,issuedAt:stamp,status:id==="payment-alert"?"Simulated mismatch":"Test only",
   details:[{label:"Customer",value:"Alex Example · اسم تجريبي"},{label:"Transaction",value:"TEST ONLY"}],
   ...(financial?{orderLines:[{title:"Sample creative service",quantity:1,total:"OMR 25.000"}],subtotal:"OMR 25.000",vat:"OMR 1.250",total:"OMR 26.250"}:{}),
   notice:"TEST ONLY — do not fulfil, refund or book anything.",purpose:"Internal email acceptance test; no customer transaction occurred.",primary:{label:"Contact Aiwa",url:"https://aiwamediagroup.com/contact"}
  })};
 }
 return {...message,to,cc:undefined,replyTo,subject:"[TEST] "+id+" · "+reference,id:reference+"-"+id+"-"+to.split("@")[0],sentAt:stamp,deliveryClass:undefined};
}
