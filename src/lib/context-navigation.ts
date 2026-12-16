import { iaRoutes, portfolioPath, projectPath, servicePath, type ServiceSlug } from "./routes";

export type ContextLink = Readonly<{ href: string; label: string }>;
export type Division = "development" | "creatives" | "campaigns";

export const divisionLinks: Record<Division, ContextLink> = {
  development: { href: portfolioPath("development"), label: "Development portfolio" },
  creatives: { href: portfolioPath("creatives"), label: "Creatives portfolio" },
  campaigns: { href: portfolioPath("campaigns"), label: "Campaigns portfolio" },
};

export const serviceDivisions: Record<ServiceSlug, Division> = {
  "creative-production": "creatives", marketing: "campaigns", development: "development",
  "web-development": "development", "app-development": "development", "management-systems": "development",
  "it-support": "development", branding: "campaigns", events: "campaigns",
  "digital-advertising": "campaigns", audio: "creatives", "film-motion": "creatives",
};

// Only documented product captures already present in the technology registry.
export const offeringEvidence = {
  "aiwa-creators": projectPath("aiwa-creators"),
  "menu-minute": projectPath("menu-minute"),
  "bababuilds-erp": projectPath("bababuilds-erp"),
} as const;
export function offeringProject(id: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(offeringEvidence, id) ? offeringEvidence[id as keyof typeof offeringEvidence] : undefined;
}
export function projectOffering(slug: string): string | undefined {
  const id = Object.entries(offeringEvidence).find(([, path]) => path === projectPath(slug))?.[0];
  return id ? `${iaRoutes.saas}?offering=${id}#saas-products` : undefined;
}

export function serviceContext(slug: ServiceSlug): ContextLink[] {
  return [divisionLinks[serviceDivisions[slug]], { href: iaRoutes.work, label: "All selected work" },
    { href: iaRoutes.caseStudies, label: "Documented case studies" }];
}
export function divisionContext(division: Division): ContextLink[] {
  const services = (Object.keys(serviceDivisions) as ServiceSlug[]).filter(slug => serviceDivisions[slug] === division);
  const labels: Record<ServiceSlug, string> = { "creative-production": "Creative production", marketing: "Marketing",
    development: "Development services", "web-development": "Web development", "app-development": "App development", "management-systems": "Management systems", "it-support": "IT support & cloud operations", branding: "Branding", events: "Events", "digital-advertising": "Digital advertising", audio: "Audio", "film-motion": "Film & Motion" };
  return [...services.map(slug => ({ href: servicePath(slug), label: labels[slug] })),
    ...Object.entries(divisionLinks).filter(([key]) => key !== division).map(([, link]) => link)];
}
