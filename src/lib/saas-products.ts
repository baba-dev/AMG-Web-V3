import { developmentServices } from "@/lib/development";
import { technologyProjects } from "@/lib/work/technology";

const service = (id: string) => developmentServices.find((item) => item.id === id)!;
const project = (slug: string) => technologyProjects.find((item) => item.slug === slug)!;
const email = service("email");
const cloud = service("cloud");
const software = service("software");
const menu = project("menu-minute");

export type SaasDoc = Readonly<{ label: string; href: string; size: string }>;
export type SaasLink = Readonly<{ kind: "external" | "internal" | "enquiry"; href: string; label: string }>;
export type SaasProduct = Readonly<{
  id: "aiwamail" | "aiwa-creators" | "menu-minute" | "storefront" | "web-hosting" | "bababuilds-erp";
  name: string; category: string; lead: string; copy: string;
  deliverables: readonly string[]; accent: string; link: SaasLink;
  /** Short status line, e.g. early access. */ badge?: string;
  docs: readonly SaasDoc[];
}>;

/**
 * Owner-supplied offering list (2 Dec 2026). Copy comes only from owner-approved sources: the Development service
 * scope (src/lib/development.ts), the technology portfolio records (src/lib/work/technology.ts) and the line published
 * on aiwamail.com ("Professional Email Services By aiwamediagroup.com"). No plans, pricing, feature lists, customer
 * numbers or product URLs beyond those on record are asserted. Web Hosting has no product page
 * on record, so they link to an enquiry instead of an invented destination. Owner-supplied 2 Dec 2026: Storefront
 * (https://pos.bababuilds.com/, "Point of Sale solution that's easy to use and extensible for each use case") and
 * BabaBuilds ERP (https://erp.bababuilds.com/). The product is spelled MenuMinute. Brochure copy for Aiwa Creators
 * (creator.aiwamediagroup.com, private early access), MenuMinute and BabaBuilds ERP comes from the owner-supplied PDFs
 * in public/downloads/brochures/ (2 Dec 2026).
 */
export const saasProducts: readonly SaasProduct[] = [
  {
    id: "aiwamail", name: "AiwaMail", category: "Email", lead: email.lead,
    copy: email.copy,
    deliverables: email.deliverables, accent: email.accent,
    link: { kind: "external", href: "https://aiwamail.com/", label: "VISIT AIWAMAIL.COM" },
    docs: [],
  },
  {
    id: "aiwa-creators", name: "Aiwa Creators", category: "AI creative studio", lead: "From first thought to final media.",
    copy: "One AI workspace for images, video, voice and AI presenters, built for Oman's creators, influencers and media agencies.",
    deliverables: ["Images", "Video", "Voice", "AI presenters", "Scripts", "Storyboards"], accent: service("ai").accent,
    badge: "Private early access",
    link: { kind: "external", href: "https://creator.aiwamediagroup.com/", label: "VISIT AIWA CREATORS" },
    docs: [{ label: "Aiwa Creators brochure (English / العربية)", href: "/downloads/brochures/aiwa-creators-brochure-en-ar.pdf", size: "6.3 MB" }],
  },
  {
    id: "menu-minute", name: menu.name, category: "Restaurant software", lead: "Great food. Smoother service. Happier you.",
    copy: "Beautiful QR menus. Clearer orders. A kitchen in sync. MenuMinute brings your menu, guest orders, counter and kitchen work into one connected place.",
    deliverables: ["QR menus", "Guest ordering", "Counter POS", "Kitchen Pro", "Tables & guests", "Owner dashboard"], accent: service("software").accent,
    link: { kind: "external", href: menu.website!, label: "VISIT MENUMINUTE" },
    docs: [
      { label: "MenuMinute restaurant brochure", href: "/downloads/brochures/menuminute-restaurant-brochure.pdf", size: "2.6 MB" },
      { label: "MenuMinute user guide (English / हिन्दी)", href: "/downloads/brochures/menuminute-user-guide.pdf", size: "10.7 MB" },
    ],
  },
  {
    id: "storefront", name: "Storefront (POS)", category: "Point of sale", lead: "Easy to use. Extensible.",
    copy: "A point of sale solution that's easy to use and extensible for each use case.",
    deliverables: ["Easy to use", "Extensible for each use case"], accent: service("web").accent,
    link: { kind: "external", href: "https://pos.bababuilds.com/", label: "VISIT STOREFRONT" },
    docs: [],
  },
  {
    id: "web-hosting", name: "Web Hosting", category: "Cloud & hosting", lead: cloud.lead,
    copy: "Hosting for websites and digital products, backed by Aiwa's cloud and DevOps team. " + cloud.copy,
    deliverables: cloud.deliverables, accent: cloud.accent,
    link: { kind: "enquiry", href: "/contact#enquiries", label: "ASK ABOUT HOSTING" },
    docs: [],
  },
  {
    id: "bababuilds-erp", name: "BabaBuilds ERP", category: "Business software", lead: "From the first quote to the monthly close.",
    copy: "One workspace for the questions that follow every job. Who approved it? Have we billed it? What did it cost us?",
    deliverables: ["Sales", "Operations", "Billing", "Tax", "Finance"], accent: "#c3eb6a",
    link: { kind: "external", href: "https://erp.bababuilds.com/", label: "VISIT BABABUILDS ERP" },
    docs: [{ label: "BabaBuilds ERP sales brochure", href: "/downloads/brochures/bababuilds-erp-sales-brochure.pdf", size: "2.5 MB" }],
  },
];

export const customSaas = {
  lead: software.lead, copy: software.copy, deliverables: software.deliverables,
} as const;
