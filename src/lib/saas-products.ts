import { developmentServices } from "@/lib/development";
import { technologyProjects } from "@/lib/work/technology";

const service = (id: string) => developmentServices.find((item) => item.id === id)!;
const project = (slug: string) => technologyProjects.find((item) => item.slug === slug)!;
const email = service("email");
const cloud = service("cloud");
const software = service("software");
const menu = project("menu-minute");
const erp = project("bababuilds-erp");

export type SaasLink = Readonly<{ kind: "external" | "internal" | "enquiry"; href: string; label: string }>;
export type SaasProduct = Readonly<{
  id: "aiwamail" | "menu-minute" | "storefront" | "web-hosting" | "bababuilds-erp";
  name: string; category: string; lead: string; copy: string;
  deliverables: readonly string[]; accent: string; link: SaasLink;
}>;

/**
 * Owner-supplied offering list (2 Dec 2026). Copy comes only from owner-approved sources: the Development service
 * scope (src/lib/development.ts), the technology portfolio records (src/lib/work/technology.ts) and the line published
 * on aiwamail.com ("Professional Email Services By aiwamediagroup.com"). No plans, pricing, feature lists, customer
 * numbers or product URLs beyond those already on record are asserted. Storefront and Web Hosting have no product page
 * on record, so they link to an enquiry instead of an invented destination.
 */
export const saasProducts: readonly SaasProduct[] = [
  {
    id: "aiwamail", name: "AiwaMail", category: "Email", lead: email.lead,
    copy: email.copy,
    deliverables: email.deliverables, accent: email.accent,
    link: { kind: "external", href: "https://aiwamail.com/", label: "VISIT AIWAMAIL.COM" },
  },
  {
    id: "menu-minute", name: menu.name, category: "Hospitality technology", lead: menu.headline,
    copy: menu.description + " " + menu.detail.split(". ").pop(),
    deliverables: ["Digital menus", "QR ordering", "Kitchen workflows"], accent: service("software").accent,
    link: { kind: "external", href: menu.website!, label: "VISIT MENU MINUTE" },
  },
  {
    id: "storefront", name: "Storefront (POS)", category: "Point of sale", lead: "Sell where your customers are.",
    copy: "Point-of-sale and storefront software, part of Aiwa's SaaS and business software offering.",
    deliverables: ["Point of sale", "Storefront"], accent: service("web").accent,
    link: { kind: "enquiry", href: "/contact#enquiries", label: "ASK ABOUT STOREFRONT" },
  },
  {
    id: "web-hosting", name: "Web Hosting", category: "Cloud & hosting", lead: cloud.lead,
    copy: "Hosting for websites and digital products, backed by Aiwa's cloud and DevOps team. " + cloud.copy,
    deliverables: cloud.deliverables, accent: cloud.accent,
    link: { kind: "enquiry", href: "/contact#enquiries", label: "ASK ABOUT HOSTING" },
  },
  {
    id: "bababuilds-erp", name: erp.name, category: "Business software", lead: erp.headline,
    copy: erp.description + " " + erp.detail.split(". ")[0] + ".",
    deliverables: ["Proposals", "E-signatures", "Invoicing", "Financial workflows"], accent: "#c3eb6a",
    link: { kind: "internal", href: "/work/technology/bababuilds-erp", label: "SEE IT IN OUR PORTFOLIO" },
  },
];

export const customSaas = {
  lead: software.lead, copy: software.copy, deliverables: software.deliverables,
} as const;
