import { websiteEnquiryMailto } from "@/lib/aiwa-presence";
import { workProjects } from "./projects";
import { technologyProjects } from "./technology";
import { directoryCapabilities } from "./directory";

export const enquiryInterests = [
  { id: "brand", label: "Brand identity", description: "A new identity, a refresh or a brand system." },
  { id: "marketing", label: "Campaigns & marketing", description: "A campaign, strategy or more effective communications." },
  { id: "production", label: "Creative production", description: "Photography, film, content or branded experiences." },
  { id: "digital", label: "Technology", description: "A website, software product or connected system." },
] as const;
export type EnquiryInterest = (typeof enquiryInterests)[number]["id"];
export type EnquiryOrigin = "work" | "project" | "technology" | "technology-project" | "case-studies" | "clients";
export type EnquiryContext = Readonly<{ origin: EnquiryOrigin; project?: string; interest?: EnquiryInterest }>;

const origins: readonly EnquiryOrigin[] = ["work","project","technology","technology-project","case-studies","clients"];
const isInterest = (value: string | null): value is EnquiryInterest => enquiryInterests.some(item => item.id === value);

/** Only known public catalogue IDs enter the context. No free text, user
 * identifiers, referrer URLs or arbitrary mail headers are accepted. */
export function parseEnquiryContext(search: string): EnquiryContext | null {
  const params = new URLSearchParams(search);
  const origin = origins.find(item => item === params.get("from"));
  if (!origin) return null;
  const slug = params.get("project");
  const project = origin === "project" ? workProjects.find(item => item.slug === slug)
    : origin === "technology-project" ? technologyProjects.find(item => item.slug === slug) : undefined;
  if ((origin === "project" || origin === "technology-project") && !project) return null;
  const interest = params.get("interest");
  const workProject = origin === "project" ? workProjects.find(item => item.slug === slug) : undefined;
  const inferred = origin === "technology" || origin === "technology-project" ? "digital"
    : workProject ? directoryCapabilities(workProject).find(item => isInterest(item)) : undefined;
  return { origin, ...(project ? {project:project.slug} : {}), ...(isInterest(interest) ? {interest} : inferred && isInterest(inferred) ? {interest:inferred} : {}) };
}

export function enquiryHref(context: EnquiryContext): string {
  const params = new URLSearchParams({from: context.origin});
  if (context.project) params.set("project", context.project);
  if (context.interest) params.set("interest", context.interest);
  return "/contact?" + params.toString() + "#enquiries";
}

export function enquiryProjectName(context: EnquiryContext | null): string | undefined {
  if (context?.origin === "project") return workProjects.find(item => item.slug === context.project)?.client;
  if (context?.origin === "technology-project") return technologyProjects.find(item => item.slug === context.project)?.name;
}

export function enquiryEmailHref(context: EnquiryContext | null): string {
  const defaultHref = websiteEnquiryMailto + "&subject=New%20project%20enquiry%20for%20Aiwa";
  if (!context) return defaultHref;
  const project = enquiryProjectName(context);
  const interest = enquiryInterests.find(item => item.id === context.interest)?.label;
  const subject = "New project enquiry for Aiwa" + (interest ? " — " + interest : "");
  const lines = [
    "Hello Aiwa,", "", "I would like to discuss a project.",
    ...(project ? ["Portfolio reference: " + project] : []),
    ...(interest ? ["Area of interest: " + interest] : []),
    "", "What we are looking to achieve:", "", "Indicative timing (if known):", "",
    "Thank you.",
  ];
  return websiteEnquiryMailto + "&subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\r\n"));
}
