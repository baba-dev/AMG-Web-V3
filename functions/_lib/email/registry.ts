import { renderEmail } from "./layout";
import type { EmailSpec, RenderedEmail } from "./types";

export const transactionalTemplateIds = [
  "customer-enquiry","internal-enquiry","booking-acknowledgement",
  "internal-booking","careers-acknowledgement","collaboration-acknowledgement",
  "product-enquiry-acknowledgement","intake-notification","work-order","payment-receipt","payment-alert",
] as const;
export type TransactionalTemplateId = typeof transactionalTemplateIds[number];
export function renderRegisteredEmail(id:TransactionalTemplateId,spec:EmailSpec):RenderedEmail {
  if (!transactionalTemplateIds.includes(id)) throw new Error("email_template");
  return renderEmail(spec);
}
