import { oldSiteRedirects } from "./legacy-site-migration";

/**
 * IA 2.0 URL contract. Reserved paths are not published until their App Router
 * pages, content and export checks exist. Keep canonical URL policy separate
 * from navigation so dormant routes never accidentally become public.
 */
export const serviceSlugs = [
  "creative-production", "marketing", "development", "web-development", "app-development", "management-systems", "it-support", "branding", "events", "digital-advertising", "audio", "film-motion",
] as const;
export type ServiceSlug = (typeof serviceSlugs)[number];

export const iaRoutes = {
  home: "/",
  services: "/services",
  photography: "/services/photography",
  work: "/work",
  caseStudies: "/work/case-studies",
  portfolio: "/portfolio",
  products: "/products",
  saas: "/products/saas",
  websiteProducts: "/products/website",
  shop: "/shop",
  checkout: "/shop/checkout",
  thanks: "/shop/thanks",
  intake: "/shop/intake",
  about: "/about",
  team: "/about/team",
  clients: "/about/clients",
  testimonials: "/about/testimonials",
  contact: "/contact",
  book: "/contact/book",
  office: "/contact/office",
  resources: "/resources",
  downloads: "/resources/downloads",
  sitemap: "/resources/sitemap",
  legal: "/legal",
  privacy: "/legal/privacy",
  terms: "/legal/terms",
} as const;

export function servicePath(slug: ServiceSlug) { return `/services/${slug}` as const; }
export function portfolioPath(slug: "development" | "creatives" | "campaigns") { return `/portfolio/${slug}` as const; }
export function projectPath(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Invalid project slug: " + slug);
  return `/work/${slug}` as const;
}

/** Exact legacy aliases; corresponding targets are verified after export. */
export const legacyRedirects = {
  ...oldSiteRedirects,
  "/specialisms": iaRoutes.services,
  "/specialisms/creatives": servicePath("creative-production"),
  "/specialisms/marketing": servicePath("marketing"),
  "/specialisms/tech": servicePath("development"),
  "/specialisms/it-support": servicePath("it-support"),
  "/specialisms/branding": servicePath("branding"),
  "/specialisms/events": servicePath("events"),
  "/specialisms/social": servicePath("marketing"),
  "/specialisms/sports": servicePath("events"),
  "/specialisms/studio": servicePath("creative-production"),
  "/specialisms/global": iaRoutes.services,
  "/work/technology": portfolioPath("development"),
  "/work/clients": iaRoutes.clients,
  "/testimonials": iaRoutes.testimonials,
  "/saas": iaRoutes.saas,
  "/downloads": iaRoutes.downloads,
  "/privacy": iaRoutes.privacy,
  "/terms": iaRoutes.terms,
  "/book": iaRoutes.book,
} as const;

/** Retired without an equivalent destination; serve a genuine not-found. */
export const retiredRoutes = ["/specialisms/corporate"] as const;
/** No generated page, navigation or sitemap entry until approved content exists. /shop was released 8 Dec 2026 with the Paymob shop. */
export const reservedRoutes = [iaRoutes.websiteProducts] as const;

/** Internal design/content identifiers remain stable while public URL slugs change. */
export const serviceContentSlugs = {
  "creative-production": "creatives", marketing: "marketing", development: "tech",
  "web-development": "web-development", "app-development": "app-development", "management-systems": "management-systems",
  "it-support": "it-support", branding: "branding", events: "events", "digital-advertising": "digital-advertising", audio: "audio", "film-motion": "film-motion",
} as const satisfies Record<ServiceSlug, string>;
export function publicServiceSlug(contentSlug: string): ServiceSlug {
  const slug = serviceSlugs.find(item => serviceContentSlugs[item] === contentSlug);
  if (!slug) throw new Error("Retired or unknown service: " + contentSlug);
  return slug;
}
export function servicePathForContent(contentSlug: string) {
  return servicePath(publicServiceSlug(contentSlug));
}
