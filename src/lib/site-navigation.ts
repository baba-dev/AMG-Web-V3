import { iaRoutes as r, servicePath } from "./routes";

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
      { label: "Our Work", href: r.work, description: "Our project stories and selected work." },
      { label: "Division Portfolios", href: r.portfolio, description: "Explore work across our disciplines." },
      { label: "Service Offerings", href: r.services, description: "Explore our complete range of services." },
      { label: "Case Studies", href: r.caseStudies, description: "A closer look at the brief, thinking and outcome." },
    ],
  },
  {
    id: "about", label: "ABOUT", eyebrow: "PEOPLE / PLACE", title: "Muscat made. World facing.", accent: "#71b9d3",
    caption: "An independent creative and technology agency built in Oman.",
    items: [
      { label: "About Aiwa", href: r.about, description: "Our story, values and way of working." },
      { label: "Our Clients", href: r.clients, description: "Brands and organisations we have worked beside." },
      { label: "Customer Testimonials", href: r.testimonials, description: "What clients say about working with Aiwa." },
      { label: "Our Team", href: "#", description: "Meet the people behind Aiwa. Coming soon." },
    ],
  },
  {
    id: "creatives", label: "CREATIVES", eyebrow: "IMAGE / FILM / SOUND", title: "Make it impossible to ignore.", accent: "#f2ad67",
    caption: "Original production for every place a brand needs to be felt.",
    items: [
      { label: "Creative Production", href: servicePath("creative-production"), description: "Design, photography, film and motion." },
      { label: "Photography", href: r.photography, description: "Campaign, product, people and editorial imagery." },
      { label: "Film & Motion", href: servicePath("film-motion"), description: "Vibrant films, animation and social-first motion." },
      { label: "Audio & Sonic", href: servicePath("audio"), description: "Immersive audio, voice and sonic storytelling." },
    ],
  },
  {
    id: "campaigns", label: "CAMPAIGNS", eyebrow: "ATTENTION / RECALL", title: "Ideas that travel.", accent: "#f59abb",
    caption: "Strategy, identity and content designed to move through culture.",
    items: [
      { label: "Marketing", href: servicePath("marketing"), description: "Campaign strategy and channel thinking." },
      { label: "Digital Advertising", href: servicePath("digital-advertising"), description: "Integrated campaigns across paid and organic channels." },
      { label: "Brand & Identity", href: servicePath("branding"), description: "Positioning and visual systems with staying power." },
      { label: "Events & Experiences", href: servicePath("events"), description: "Bring people together through branded experiences." },
    ],
  },
  {
    id: "development", label: "DEVELOPMENT", eyebrow: "PRODUCTS / SYSTEMS", title: "Beautifully engineered.", accent: "#8ea5ff",
    caption: "Useful digital products and resilient infrastructure, built as one.",
    items: [
      { label: "Development", href: servicePath("development"), description: "Explore our complete technology offering." },
      { label: "Web Development", href: servicePath("web-development"), description: "Websites, stores and web platforms." },
      { label: "App Development", href: servicePath("app-development"), description: "Mobile, web and cross-platform apps." },
      { label: "Management Systems", href: servicePath("management-systems"), description: "ERP, CRM, POS and inventory in one flow." },
      { label: "IT Support & Cloud", href: servicePath("it-support"), description: "Cloud operations and support to keep you moving." },
      { label: "SaaS Products", href: r.saas, description: "Explore our packaged software products." },
    ],
  },
  {
    id: "start", label: "START HERE", eyebrow: "A GOOD BEGINNING", title: "Bring us the brave brief.", accent: "#c3eb6a",
    caption: "A quick question, a detailed brief or just the start of an idea.",
    items: [
      { label: "Contact Us", href: r.contact, description: "Tell us what you are making and where you are stuck." },
      { label: "Book a Meeting", href: r.book, description: "Request a focused conversation with the right team." },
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

/** Canonical paths for static-export entry, trailing slash and .html aliases. */
export function navigationPath(path: string) {
  return (path.split(/[?#]/,1)[0].replace(/\.html$/, "").replace(/\/+$/, "") || "/");
}
export function currentNavigationGroup(path: string): MegaMenuGroup["id"] | undefined {
  const current = navigationPath(path);
  if (current === "/products" || current.startsWith("/products/")) return "development";
  // Prefer the most specific published destination. A service detail is not
  // simultaneously the Work group's generic /services directory.
  let match: { id: MegaMenuGroup["id"]; length: number } | undefined;
  for (const group of megaMenuGroups) for (const item of group.items) {
    if (!item.href.startsWith("/")) continue;
    const target = navigationPath(item.href);
    if (current === target || (target !== "/" && current.startsWith(target + "/"))) {
      if (!match || target.length > match.length) match = { id: group.id, length: target.length };
    }
  }
  return match?.id;
}
export function isCurrentNavigationItem(group: MegaMenuGroup, index: number, path: string) {
  const item = group.items[index];
  return item.href.startsWith("/") && !item.href.includes("#") &&
    navigationPath(item.href) === navigationPath(path) &&
    group.items.findIndex(candidate => candidate.href === item.href) === index;
}
