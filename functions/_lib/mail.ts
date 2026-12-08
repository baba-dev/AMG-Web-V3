import type { Env } from "./types";
import { deliverSmtp, type SmtpSocket } from "./smtp";

export type MailMessage = { to: string; subject: string; text: string; html: string; replyTo?: string; id?: string };
export type SendMail = (env: Env | Partial<Env>, msg: MailMessage) => Promise<void>;

export const sendMail: SendMail = async (env, msg) => {
  if (env.EMAIL_ENABLED !== "true") throw new Error("email_disabled");
  if (env.SMTP_HOST !== "aiwamail.com" || env.SMTP_PORT !== "465" || env.SMTP_SECURE !== "true" ||
      !env.SMTP_USER || !env.SMTP_PASSWORD || env.EMAIL_FROM !== env.SMTP_USER) throw new Error("email_configuration");
  if (env.SITE_ORIGIN !== "https://aiwamediagroup.com" && !env.EMAIL_TEST_TO) throw new Error("email_preview_recipient_required");
  const { connect } = await import("cloudflare:sockets");
  await deliverSmtp(() => connect({ hostname: "aiwamail.com", port: 465 }, { secureTransport: "on" }) as SmtpSocket,
    { user: env.SMTP_USER, password: env.SMTP_PASSWORD, from: env.EMAIL_FROM, message: env.EMAIL_TEST_TO ? { ...msg, to: env.EMAIL_TEST_TO, replyTo: undefined } : msg });
};
