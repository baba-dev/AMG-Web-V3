// Run only after deployment, with EMAIL_ACCEPTANCE_SECRET supplied securely in the environment.
import { randomUUID } from "node:crypto";
const secret=process.env.EMAIL_ACCEPTANCE_SECRET;
if(!secret||secret.length<32)throw Error("EMAIL_ACCEPTANCE_SECRET required");
const run=process.env.EMAIL_ACCEPTANCE_RUN||randomUUID();
const templates=["customer-enquiry","internal-enquiry","booking-acknowledgement","internal-booking","careers-acknowledgement","collaboration-acknowledgement","product-enquiry-acknowledgement","intake-notification","work-order","payment-receipt","payment-alert"];
const recipients=["sameer@aiwamediagroup.com","imaad@aiwamediagroup.com"];
let failed=0;
console.log("Acceptance run:",run);
for(const template of templates)for(const recipient of recipients){
 try{
  const r=await fetch("https://aiwamediagroup.com/api/email-acceptance",{method:"POST",redirect:"error",headers:{authorization:"Bearer "+secret,"content-type":"application/json"},body:JSON.stringify({run,template,recipient}),signal:AbortSignal.timeout(60000)});
  const result=await r.json();
  console.log(JSON.stringify({template,recipient,http:r.status,status:result.status||"failed"}));
  if(!r.ok||result.status!=="smtp-accepted")failed++;
 }catch{failed++;console.log(JSON.stringify({template,recipient,status:"uncertain"}));}
}
if(failed)process.exitCode=1;
