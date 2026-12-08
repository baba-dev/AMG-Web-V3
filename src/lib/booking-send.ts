import { mailtoHref, type BookingDraft } from "@/lib/booking";

export type { BookingDraft };
export type SendResult = Readonly<{ ok: boolean; mode: "mailto" | "sent" }>;

/** The one seam the later email feature replaces: give it a draft, it delivers it. */
export interface BookingSender { send(draft: BookingDraft): Promise<SendResult>; }

/** Opens the visitor's own mail app with the draft addressed to the agent. Nothing leaves the browser until they press send. */
export const mailtoSender: BookingSender = {
  async send(draft) {
    window.location.href = mailtoHref(draft);
    return { ok: true, mode: "mailto" };
  },
};

export const bookingSender: BookingSender = mailtoSender;
