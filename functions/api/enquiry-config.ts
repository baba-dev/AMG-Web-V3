import {mailReady} from "../_lib/mail";
import type {Env} from "../_lib/types";
export function onRequestGet({env,request}:{env:Env;request:Request}){
 const enabled=!(env.SITE_ORIGIN==="https://aiwamediagroup.com" && env.EMAIL_TEST_TO) && mailReady(env) && !!env.EMAIL_DB && !!env.TURNSTILE_SECRET_KEY && env.SITE_ORIGIN===new URL(request.url).origin && (env.SITE_ORIGIN==="https://aiwamediagroup.com" || !!env.EMAIL_TEST_TO);
 return Response.json({enquiry:enabled&&env.EMAIL_ENQUIRY_ENABLED==="true",booking:enabled&&env.EMAIL_BOOKING_ENABLED==="true"},{headers:{"Cache-Control":"no-store"}});
}
