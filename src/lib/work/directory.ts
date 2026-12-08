import { workProjects, type WorkProject } from "./projects";

export const directoryCategories = [
  { id: "all", label: "ALL WORK" },
  { id: "brand", label: "BRANDING" },
  { id: "marketing", label: "MARKETING" },
  { id: "production", label: "PRODUCTION" },
  { id: "digital", label: "TECHNOLOGY" },
  { id: "featured", label: "FEATURED BRANDS" },
] as const;
export type DirectoryCategory = (typeof directoryCategories)[number]["id"];
type Capability = Exclude<DirectoryCategory, "all">;
type Slug = (typeof workProjects)[number]["slug"];

// Source-backed capability membership, independent of the single editorial
// discipline in the original catalogue. Keep the historic digital query key.
// MYMO and Casabella marketing scope is documented in case-study-showcase.ts;
// Aqua's website and production scope and Vitamin's systems are in projects.ts.
// BEST is a featured brand; no specific campaign deliverables are confirmed.
const capabilities = {
  "mymo-express": ["brand", "marketing"],
  "casabella-oman": ["brand", "marketing"],
  "best-genetco": ["featured"],
  "aqua-petro": ["production", "digital"],
  "razmazaan": ["brand"],
  "vitamin-phones": ["digital"],
} as const satisfies Record<Slug, readonly [Capability, ...Capability[]]>;

export function directoryCapabilities(project: WorkProject): readonly Capability[] {
  return Object.hasOwn(capabilities, project.slug) ? capabilities[project.slug as Slug] : [];
}
export function matchesDirectoryCategory(project: WorkProject, category: DirectoryCategory): boolean {
  return category === "all" || directoryCapabilities(project).includes(category);
}
export function directoryCategory(project: WorkProject): Capability {
  const category = directoryCapabilities(project)[0];
  if (!category) throw new Error("Missing portfolio capability for " + project.slug);
  return category;
}
export function isDirectoryCategory(value: string | null): value is DirectoryCategory {
  return directoryCategories.some(option => option.id === value);
}
export const workVisuals={
 "mymo-express":{chapter:"CONNECTION / 01",accent:"#ee6433"},
 "casabella-oman":{chapter:"DESIGN / 02",accent:"#e85c74"},
 "best-genetco":{chapter:"CULTURE / 03",accent:"#527eac"},
 "aqua-petro":{chapter:"INDUSTRY / 04",accent:"#53bbcd"},
 "razmazaan":{chapter:"FLAVOUR / 05",accent:"#bc6748"},
 "vitamin-phones":{chapter:"SYSTEMS / 06",accent:"#a87ac8"},
} as const;
