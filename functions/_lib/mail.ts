import type { Env } from "./types";
import { deliverSmtp, mailbox, recipientList, type SmtpSocket } from "./smtp";

export type MailMessage = { to: string; cc?: string[]; subject: string; text: string; html: string; replyTo?: string; id?: string; sentAt?: string; deliveryClass?: "commerce" };
export type SendMail = (env: Env | Partial<Env>, msg: MailMessage) => Promise<void>;

export function teamAddress(env:Partial<Env>, fallback?:string):Pick<MailMessage,"to"|"cc"> | null {
  const list=recipientList(env.EMAIL_INTERNAL_TO ?? fallback);
  if(env.SITE_ORIGIN==="https://aiwamediagroup.com" && (!list || list.length!==2 || !["imaad@aiwamediagroup.com","sameer@aiwamediagroup.com"].every(a=>list.some(x=>x.toLowerCase()===a))))return null;
  if(!list || list.some(a=>a.toLowerCase()===env.EMAIL_FROM?.toLowerCase()))return null;
  return {to:list[0],...(list.length>1?{cc:list.slice(1)}:{})};
}
export function mailReady(env:Partial<Env>):boolean {
  return env.EMAIL_ENABLED==="true" && env.SMTP_HOST==="aiwamail.com" && env.SMTP_PORT==="465" && env.SMTP_SECURE==="true" &&
    env.SMTP_USER==="website@aiwamediagroup.com" && mailbox(env.SMTP_USER) && !!env.SMTP_PASSWORD && !env.SMTP_PASSWORD.includes("\0") && env.EMAIL_FROM===env.SMTP_USER && mailbox(env.EMAIL_REPLY_TO ?? "") && !!recipientList(env.EMAIL_INTERNAL_TO) &&
    (env.SITE_ORIGIN==="https://aiwamediagroup.com" ? (!env.EMAIL_TEST_TO || !!recipientList(env.EMAIL_TEST_TO)) : !!env.EMAIL_TEST_TO && !!recipientList(env.EMAIL_TEST_TO));
}
/** Only server-constructed commerce messages bypass the enquiry test override on the canonical
 * production site. The shop is already public; redirecting a real paid receipt to EMAIL_TEST_TO
 * would silently deprive a paying customer of their receipt. Preview always uses test routing.
 * Verified paid orders, signed anomaly alerts and authorised intake are the only callers.
 */
export function routeMail(env:Partial<Env>,msg:MailMessage):MailMessage {
  const test=env.EMAIL_TEST_TO ? recipientList(env.EMAIL_TEST_TO) : null;
  if (env.EMAIL_TEST_TO && !test) throw new Error("email_configuration");
  if (env.SITE_ORIGIN==="https://aiwamediagroup.com" && msg.deliveryClass==="commerce") return msg;
  return test ? {...msg,to:test[0],cc:test.slice(1),replyTo:undefined} : msg;
}
export const sendMail: SendMail = async (env, msg) => {
  if (env.EMAIL_ENABLED !== "true") throw new Error("email_disabled");
  if (!mailReady(env) || !env.SMTP_USER || !env.SMTP_PASSWORD || !env.EMAIL_FROM) throw new Error("email_configuration");
  const routed=routeMail(env,msg);
  const { connect } = await import("cloudflare:sockets");
  await deliverSmtp(() => connect({ hostname: "aiwamail.com", port: 465 }, { secureTransport: "on" }) as SmtpSocket,
    { user: env.SMTP_USER, password: env.SMTP_PASSWORD, from: env.EMAIL_FROM, message: routed });
};
