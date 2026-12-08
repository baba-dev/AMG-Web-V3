import { shopLaunched } from "./shop/launch";
import { iaRoutes as r, servicePath, portfolioPath } from "./routes";

export type MegaMenuItem = Readonly<{
  label: string;
  href: string;
  description: string;
  external?: boolean;
}>;

export type MegaMenuGroup = Readonly<{
  id: "work" | "about" | "creatives" | "campaigns" | "development" | "start";
  label: string;
  eyebrow: string;
  title: string;
  caption: string;
  accent: string;
  items: readonly MegaMenuItem[];
}>;


/** Canonical IA shared by both headers and mobile navigation. */
export const megaMenuGroups = [
  {
    id: "work", label: "WORK", eyebrow: "SELECTED / ARCHIVE", title: "Proof, not promises.", accent: "#ef6559",
    caption: "Campaigns, platforms and identities made with ambitious teams.",
    items: [
      { label: "Selected Work", href: r.work, description: "Our project stories and selected work." },
      { label: "Portfolio", href: r.portfolio, description: "Explore work across our disciplines." },
      { label: "Case Studies", href: r.caseStudies, description: "A closer look at the brief, thinking and outcome." },
      { label: "Development Portfolio", href: portfolioPath("development"), description: "Websites, software and digital experiences." },
    ],
  },
  {
    id: "about", label: "ABOUT", eyebrow: "PEOPLE / PLACE", title: "Muscat made. World facing.", accent: "#71b9d3",
    caption: "An independent creative and technology agency built in Oman.",
    items: [
      { label: "About Aiwa", href: r.about, description: "Our story, values and way of working." },
      { label: "Our Clients", href: r.clients, description: "Brands and organisations we have worked beside." },
      { label: "Customer Testimonials", href: r.testimonials, description: "What clients say about working with Aiwa." },
      { label: "Our Office", href: r.office, description: "Find our home in Muscat." },
    ],
  },
  {
    id: "creatives", label: "CREATIVES", eyebrow: "IMAGE / FILM / SOUND", title: "Make it impossible to ignore.", accent: "#f2ad67",
    caption: "Original production for every place a brand needs to be felt.",
    items: [
      { label: "Creative Production", href: servicePath("creative-production"), description: "Design, photography, film and motion." },
      { label: "Photography", href: servicePath("creative-production"), description: "Campaign, product, people and editorial imagery." },
      { label: "Film & Motion", href: servicePath("creative-production"), description: "Vibrant films, animation and social-first motion." },
      { label: "Audio & Sonic", href: servicePath("creative-production"), description: "Immersive audio, voice and sonic storytelling." },
    ],
  },
  {
    id: "campaigns", label: "CAMPAIGNS", eyebrow: "ATTENTION / RECALL", title: "Ideas that travel.", accent: "#f59abb",
    caption: "Strategy, identity and content designed to move through culture.",
    items: [
      { label: "Marketing", href: servicePath("marketing"), description: "Campaign strategy and channel thinking." },
      { label: "Digital Advertising", href: servicePath("marketing"), description: "Integrated campaigns across paid and organic channels." },
      { label: "Brand & Identity", href: servicePath("branding"), description: "Positioning and visual systems with staying power." },
      { label: "Events & Experiences", href: servicePath("events"), description: "Bring people together through branded experiences." },
    ],
  },
  {
    id: "development", label: "DEVELOPMENT", eyebrow: "PRODUCTS / SYSTEMS", title: "Beautifully engineered.", accent: "#8ea5ff",
    caption: "Useful digital products and resilient infrastructure, built as one.",
    items: [
      { label: "Development", href: servicePath("development"), description: "Explore our complete technology offering." },
      { label: "IT Support", href: servicePath("it-support"), description: "Keep your connected business moving." },
      { label: "Products & SaaS", href: r.products, description: "Explore our packaged digital offerings." },
      { label: "Development Portfolio", href: portfolioPath("development"), description: "Explore the things we have built." },
    ],
  },
  {
    id: "start", label: "START HERE", eyebrow: "A GOOD BEGINNING", title: "Bring us the brave brief.", accent: "#c3eb6a",
    caption: "A quick question, a detailed brief or just the start of an idea.",
    items: [
      { label: "Contact Us", href: r.contact, description: "Tell us what you are making and where you are stuck." },
      { label: "Book a Meeting", href: r.book, description: "Request a focused conversation with the right team." },
      ...(shopLaunched ? [{ label: "Shop", href: r.shop, description: "Pay online for services, professional email and tool credits." }] : []),
      { label: "Resources & Downloads", href: r.resources, description: "Product brochures and useful reading." },
      { label: "Visit Our Office", href: r.office, description: "Find our Muscat office and directions." },
    ],
  },
] as const satisfies readonly MegaMenuGroup[];

export const siteNavigation = megaMenuGroups.map(group => ({ label: group.label, href: group.items[0].href }));
export function resolveSiteHref(href: string, path: string): string {
  if (href === "#specialisms" && path !== "/") return r.services;
  if (href === "#contact" && path !== "/") return r.contact;
  return href.startsWith("#") && path !== "/" ? "/" + href : href;
}
