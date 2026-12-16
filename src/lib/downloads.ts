import { saasProducts, type SaasProduct } from "@/lib/saas-products";

export type DownloadKind = "Brochure" | "User guide" | "Directory";

export type DownloadItem = Readonly<{
  id: string;
  kind: DownloadKind;
  /** Product the document belongs to (name, link and file label come from `saasProducts`). Omitted for company documents. */
  productId?: SaasProduct["id"];
  /** Company documents carry their own size label; product documents take it from `saasProducts`. */
  companySize?: string;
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
  /** Label and accent shown on the card. */
  tag: Readonly<{ name: string; accent: string }>;
  /** Optional outbound link shown beside the download buttons. */
  link?: Readonly<{ href: string; label: string }>;
}>;

type Spec = Omit<DownloadItem, "size" | "tag" | "link" | "title"> & { title?: string };

const company = { name: "Aiwa Media Group", accent: "#6f2be0" } as const;

const specs: readonly Spec[] = [
  {
    id: "aiwa-media-group-brochure", kind: "Brochure", title: "Aiwa Media Group brochure", companySize: "5.4 MB",
    summary: "Branding, campaigns and software for your business, from Muscat, Oman.",
    href: "/downloads/brochures/aiwa-media-group-brochure.pdf", pages: 18, languages: ["English"],
    cover: { src: "/media/downloads/covers/aiwa-media-group-brochure.webp", width: 720, height: 899, alt: "Cover of the Aiwa Media Group brochure: Beyond the Noise. Branding, campaigns and software for your business." },
  },
  {
    id: "aiwa-service-directory", kind: "Directory", title: "Aiwa service directory", companySize: "4.3 MB",
    summary: "Every service in the Aiwa shop, arranged by chapter, each linked to its page online.",
    href: "/downloads/brochures/aiwa-service-directory.pdf", pages: 12, languages: ["English"],
    cover: { src: "/media/downloads/covers/aiwa-service-directory.webp", width: 720, height: 960, alt: "Cover of the Aiwa service directory, with a contents list of twelve chapters." },
  },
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
  if (!spec.productId) return { ...spec, title: spec.title!, size: spec.companySize!, tag: company };
  const product = saasProducts.find((p) => p.id === spec.productId)!;
  const doc = product.docs.find((d) => d.href === spec.href)!;
  const link = product.link.kind === "external" ? { href: product.link.href, label: product.link.label } : undefined;
  return { ...spec, title: doc.label, size: doc.size, tag: { name: product.name, accent: product.accent }, link };
});

export const downloadsContent = {
  kicker: "DOWNLOADABLES",
  heroHeadline: ["TAKE IT", "WITH YOU."],
  lead: "Aiwa's company brochure, service directory and product guides, as PDFs you can keep, print or forward.",
  note: "Every document opens in your browser; use the download button to save a copy.",
  closing: "Need a brochure that isn't here?",
} as const;
