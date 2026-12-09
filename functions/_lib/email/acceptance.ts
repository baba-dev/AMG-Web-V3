import { transactionalTemplateIds, type TransactionalTemplateId } from "./registry";
import { buildCustomerEnquiry, type EnquiryPayload } from "./enquiries";
import { buildInternalEnquiry } from "./internal";
import type { MailMessage } from "../mail";
import { buildWorkOrderEmail, buildReceiptEmail, buildAlertEmail } from "../mail-templates";
import { buildIntakeEmail } from "../intake";
import type { OrderRow } from "../orders";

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
  const row={ref:reference,status:"paid",subtotal_baisa:25000,vat_baisa:1250,total_baisa:26250,currency:"OMR",customer_name:"TEST — Alex Example",customer_email:to,customer_phone:null,customer_note:"TEST ONLY — do not fulfil.",items_json:JSON.stringify([{id:"test",title:"Sample creative service",qty:1,lineBaisa:26250}]),paymob_intention_id:"TEST",paymob_order_id:"TEST",paymob_txn_id:"TEST",work_order_sent_at:null,receipt_sent_at:null,created_at:stamp,paid_at:stamp} as OrderRow;
  switch(id){
   case "work-order":message=buildWorkOrderEmail(row,to);break;
   case "payment-receipt":message=buildReceiptEmail(row);break;
   case "payment-alert":message=buildAlertEmail(to,row,"TEST",{amountBaisa:25000,currency:"OMR"});break;
   case "intake-notification":message=buildIntakeEmail(to,undefined,row,{business:"TEST ONLY",contact:"Email",items:[{id:"test",answer:"Synthetic brief; no action required."}],extra:"TEST ONLY"},new Map([["test","Sample creative service"]]));break;
   default:throw Error("Unknown acceptance template");
  }
 }
 return {...message,to,cc:undefined,replyTo,subject:"[TEST] "+message.subject,id:reference+"-"+id+"-"+to.split("@")[0],sentAt:stamp,deliveryClass:undefined};
}
