// Cron only; the Pages endpoint authenticates the shared secret.
export default {
  fetch(){return new Response("Not found",{status:404});},
  async scheduled(_event,env){
    if(env.ENABLED!=="true")return;
    if(!env.RETRY_SECRET || !env.RETRY_URL || env.RETRY_URL!=="https://aiwamediagroup.com/api/enquiry-retry")throw new Error("retry_configuration");
    const res=await fetch(env.RETRY_URL,{method:"POST",headers:{Authorization:"Bearer "+env.RETRY_SECRET},redirect:"manual",signal:AbortSignal.timeout(60000)});
    if(!res.ok)throw new Error("retry_http_"+res.status);
    if(!res.headers.get("content-type")?.includes("application/json"))throw new Error("retry_invalid_response");
    const result=await res.json();
    if(!["processed","delivered","exhausted"].every(k=>Number.isSafeInteger(result[k])&&result[k]>=0))throw new Error("retry_invalid_response");
    console.log(JSON.stringify({event:"mail_retry",processed:result.processed,delivered:result.delivered,exhausted:result.exhausted}));
    if(result.exhausted>0)throw new Error("mail_delivery_exhausted");
  }
};
