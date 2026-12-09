import { siteUrl } from "../seo";
import { formatOmr } from "./pricing";
import { productPath, type ShopItem } from "./catalog";

/** One original artwork per shop category (build-time JPEG, no text), reused for social cards and the Merchant feed. */
export const categoryImagePath = (item: Pick<ShopItem, "categorySlug">) => `/media/shop/${item.categorySlug}.jpg`;
export const CATEGORY_IMAGE_SIZE = 1200;

const clip = (text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
};
const sentence = (s: string) => s.replace(/\s+/g, " ").trim().replace(/[.\s]+$/, "");
const lower1 = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** "Logo design | OMR 65 | Aiwa Media Group Oman": the service, intent and price within ~60 characters. */
export function productTitle(item: ShopItem): string {
  const price = item.unitBaisa !== null ? ` from ${formatOmr(item.unitBaisa).replace(/\.000$/, "")}` : "";
  const candidates = [
    `${item.title} in Muscat, Oman |${price} Aiwa Media Group`,
    `${item.title} Oman |${price} Aiwa Media Group`,
    `${item.title} | Aiwa Media Group`,
  ];
  return candidates.find(t => t.length <= 62) ?? clip(candidates[2], 62);
}

/** Unique, factual description: scope, price rule, lead time and how it is bought. No invented claims. */
export function productDescription(item: ShopItem): string {
  const price = item.unitBaisa !== null ? `From ${formatOmr(item.unitBaisa)}${item.unitLabel ? ` per ${item.unitLabel}` : ""}, excl. VAT. ` : "";
  const how = item.mode === "checkout" ? "Order online." : item.unitBaisa === null ? "Request a quote." : "Start on WhatsApp.";
  const lead = item.timeline.split(";")[0].trim();
  const head = `${item.title} by Aiwa Media Group, Muscat: ${lower1(sentence(item.summary))}.`;
  // Keep the commercial facts; trim the descriptive head, then the lead time, only if the snippet would run long.
  for (const tail of [`${price}${lead ? lead + ". " : ""}${how}`, `${price}${how}`]) {
    const room = 158 - tail.length - 1;
    if (room >= 60) return `${head.length <= room ? head : clip(head, room)} ${tail}`;
  }
  return clip(head, 158);
}

/**
 * Product schema for priced services (so merchant listing eligibility is possible), Service otherwise.
 * No ratings, reviews, stock claims or invented identifiers. Prices exclude 5% VAT, stated explicitly.
 */
export function productSchema(item: ShopItem) {
  const url = siteUrl(productPath(item));
  const org = { "@type": "Organization", name: "Aiwa Media Group", url: siteUrl("/") };
  const base = {
    "@context": "https://schema.org",
    name: item.title, description: productDescription(item), url, image: [siteUrl(categoryImagePath(item))],
    category: `${item.department} > ${item.category}`, brand: { "@type": "Brand", name: "Aiwa Media Group" },
  };
  if (item.unitBaisa === null) {
    return { ...base, "@type": "Service", serviceType: item.category, provider: org, areaServed: { "@type": "Country", name: "Oman" } };
  }
  return {
    ...base, "@type": "Product", sku: item.id, mpn: item.id,
    offers: {
      "@type": "Offer", url, priceCurrency: "OMR", price: (item.unitBaisa / 1000).toFixed(3),
      availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition", seller: org,
      priceSpecification: { "@type": "UnitPriceSpecification", priceCurrency: "OMR", price: (item.unitBaisa / 1000).toFixed(3), valueAddedTaxIncluded: false, ...(item.unitLabel ? { unitText: item.unitLabel } : {}) },
    },
  };
}
