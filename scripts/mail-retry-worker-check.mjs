import assert from "node:assert/strict";
import worker from "../ops/email-retry/worker.mjs";
const env={ENABLED:"true",RETRY_SECRET:"fixture",RETRY_URL:"https://aiwamediagroup.com/api/enquiry-retry"};
const realFetch=globalThis.fetch;
const log=console.log;
let calls=0;
try{
 console.log=()=>{};
 globalThis.fetch=async(url,opts)=>{calls++;assert.equal(url,env.RETRY_URL);assert.equal(opts.method,"POST");assert.equal(opts.redirect,"manual");assert.equal(opts.headers.Authorization,"Bearer fixture");return Response.json({processed:1,delivered:1,exhausted:0});};
 await worker.scheduled({}, {...env,ENABLED:"false"});assert.equal(calls,0);
 await worker.scheduled({},env);assert.equal(calls,1);
 await assert.rejects(()=>worker.scheduled({}, {...env,RETRY_URL:"https://other.example/api/enquiry-retry"}),/retry_configuration/);assert.equal(calls,1);
 globalThis.fetch=async()=>new Response("",{status:302,headers:{location:"https://other.example"}});
 await assert.rejects(()=>worker.scheduled({},env),/retry_http_302/);
 globalThis.fetch=async()=>new Response("<html>ok</html>");
 await assert.rejects(()=>worker.scheduled({},env),/retry_invalid_response/);
 globalThis.fetch=async()=>Response.json({processed:0,delivered:0});
 await assert.rejects(()=>worker.scheduled({},env),/retry_invalid_response/);
 globalThis.fetch=async()=>Response.json({processed:0,delivered:0,exhausted:1});
 await assert.rejects(()=>worker.scheduled({},env),/mail_delivery_exhausted/);
}finally{globalThis.fetch=realFetch;console.log=log;}
console.log("Retry Worker runtime contract passed");
