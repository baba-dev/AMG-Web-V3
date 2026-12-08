import { saasProducts, type SaasProduct } from "@/lib/saas-products";

export type DownloadKind = "Brochure" | "User guide";

export type DownloadItem = Readonly<{
  id: string;
  kind: DownloadKind;
  /** Product the document belongs to (name, link and file label come from `saasProducts`). */
  productId: SaasProduct["id"];
  title: string;
  /** One line taken from the document's own cover/intro copy. */
  summary: string;
  href: string;
  size: string;
  pages: number;
  /** Languages inside the PDF, e.g. English / Arabic. */
  languages: readonly string[];
  /** Page 1 of the PDF, rendered to WebP at 720px wide. */
  cover: Readonly<{ src: string; width: number; height: number; alt: string }>;
  product: SaasProduct;
}>;

type Spec = Omit<DownloadItem, "title" | "size" | "product">;

const specs: readonly Spec[] = [
  {
    id: "aiwa-creators-brochure", kind: "Brochure", productId: "aiwa-creators",
    summary: "One AI workspace for images, video, voice and AI presenters, built for Oman's creators, influencers and media agencies.",
    href: "/downloads/brochures/aiwa-creators-brochure-en-ar.pdf", pages: 14, languages: ["English", "العربية"],
    cover: { src: "/media/downloads/covers/aiwa-creators-brochure-en-ar.webp", width: 720, height: 1017, alt: "Cover of the Aiwa Creators brochure: From first thought to final media." },
  },
  {
    id: "menuminute-restaurant-brochure", kind: "Brochure", productId: "menu-minute",
    summary: "Beautiful QR menus. Clearer orders. A kitchen in sync.",
    href: "/downloads/brochures/menuminute-restaurant-brochure.pdf", pages: 10, languages: ["English"],
    cover: { src: "/media/downloads/covers/menuminute-restaurant-brochure.webp", width: 720, height: 1018, alt: "Cover of the MenuMinute restaurant brochure: Great food. Smoother service. Happier you." },
  },
  {
    id: "menuminute-user-guide", kind: "User guide", productId: "menu-minute",
    summary: "A step-by-step guide to set up and run MenuMinute. No technical knowledge needed.",
    href: "/downloads/brochures/menuminute-user-guide.pdf", pages: 62, languages: ["English", "हिन्दी"],
    cover: { src: "/media/downloads/covers/menuminute-user-guide.webp", width: 720, height: 1019, alt: "Cover of the MenuMinute user operation guide: Your restaurant, made simple." },
  },
  {
    id: "bababuilds-erp-brochure", kind: "Brochure", productId: "bababuilds-erp",
    summary: "One workspace for the questions that follow every job. Who approved it? Have we billed it? What did it cost us?",
    href: "/downloads/brochures/bababuilds-erp-sales-brochure.pdf", pages: 12, languages: ["English"],
    cover: { src: "/media/downloads/covers/bababuilds-erp-sales-brochure.webp", width: 720, height: 1018, alt: "Cover of the BabaBuilds ERP sales brochure: From the first quote to the monthly close." },
  },
];

export const downloads: readonly DownloadItem[] = specs.map((spec) => {
  const product = saasProducts.find((p) => p.id === spec.productId)!;
  const doc = product.docs.find((d) => d.href === spec.href)!;
  return { ...spec, title: doc.label, size: doc.size, product };
});

export const downloadsContent = {
  kicker: "DOWNLOADABLES",
  heroHeadline: ["TAKE IT", "WITH YOU."],
  lead: "Brochures and guides for Aiwa's software products, as PDFs you can keep, print or forward.",
  note: "Every document opens in your browser; use the download button to save a copy.",
  closing: "Need a brochure that isn't here?",
} as const;
