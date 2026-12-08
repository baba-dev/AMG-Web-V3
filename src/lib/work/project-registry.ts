import { workProjects } from "./projects";
import { technologyProjects } from "./technology";
import { projectPath } from "../routes";

export const projectRegistry = [
  ...workProjects.map(project => ({ kind: "editorial" as const, slug: project.slug, project })),
  ...technologyProjects.map(project => ({ kind: "technology" as const, slug: project.slug, project })),
];
const reserved = new Set(["case-studies", "clients", "technology"]);
const seen = new Set<string>();
for (const record of projectRegistry) {
  projectPath(record.slug);
  if (reserved.has(record.slug) || seen.has(record.slug)) throw new Error("Duplicate or reserved work slug: " + record.slug);
  seen.add(record.slug);
}
export const projectSlugs = projectRegistry.map(record => record.slug);
export const getProjectRecord = (slug: string) => projectRegistry.find(record => record.slug === slug);
