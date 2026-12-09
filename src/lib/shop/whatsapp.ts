import { formatOmr } from "./pricing";
import type { ShopItem } from "./catalog";

/** Aiwa's WhatsApp number, international format without "+" (wa.me requires that). */
export const WHATSAPP_NUMBER = "96896138461";

/** Drafted opening message for an item that is not bought online (recurring plans and quote-only services). */
export function whatsappMessage(item: ShopItem): string {
  const price = item.unitBaisa !== null ? `, from ${formatOmr(item.unitBaisa)}${item.unitLabel ? ` / ${item.unitLabel}` : ""}` : "";
  const verb = item.mode === "whatsapp" && item.unitBaisa === null ? "ask for a quote for" : "start";
  return `Hello Aiwa, I'd like to ${verb} ${item.title} (${item.id})${price}.\nBusiness name: ___\nWhat I need: ___\nPlease confirm scope and next steps.`;
}

export function whatsappLink(item: ShopItem): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage(item))}`;
}
