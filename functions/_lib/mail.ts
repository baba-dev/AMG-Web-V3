import type { Env } from "./types";

export type MailMessage = { to: string; subject: string; text: string; html: string };
export type SendMail = (env: Env | Partial<Env>, msg: MailMessage) => Promise<void>;

/**
 * Single mail seam. The owner's SMTP implementation replaces this body (Workers can open outbound
 * SMTP only on ports 465/587; credentials come from Cloudflare secrets). Until then it throws, so a
 * paid order is never silently treated as emailed. Set MAIL_STUB=log for local development.
 */
export const sendMail: SendMail = async (env, msg) => {
  if (env.MAIL_STUB === "log") {
    console.log(`[mail stub] to=${msg.to} subject=${msg.subject}\n${msg.text}`);
    return;
  }
  throw new Error("sendMail not configured");
};
