import { handleEnquiry, processEnquiry } from "../_lib/enquiry-mail";
import type { Env } from "../_lib/types";
export async function onRequestPost({request,env,waitUntil}:{request:Request;env:Env;waitUntil:(promise:Promise<unknown>)=>void}){
 const response=await handleEnquiry(request,env);
 if(response.status===202){const {reference}=await response.clone().json() as {reference:string};waitUntil(processEnquiry(env,reference).catch(()=>console.error("enquiry_background_failed",reference)));}
 return response;
}
