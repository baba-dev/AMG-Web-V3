import { shopLaunched } from "./shop/launch";
import { productPath, shopItems } from "./shop/catalog";
import { iaRoutes as r, legacyRedirects, portfolioPath, projectPath, servicePath, serviceSlugs } from "./routes";
import { projectRegistry } from "./work/project-registry";
import { getEditorialStory } from "./work/case-studies";

/** Public static HTML contract, used by export validation and future sitemap. */
const staticRoutes = [
  r.home, r.services, r.photography, r.work, r.caseStudies, r.portfolio, portfolioPath("development"), portfolioPath("creatives"), portfolioPath("campaigns"),
  r.products, r.saas, r.about, r.team, r.clients, r.testimonials, r.contact, r.book, r.office,
  r.resources, r.downloads, r.sitemap, r.legal, r.privacy, r.terms,
] as const;
export const publishedRoutes = [
  ...staticRoutes.map(path => ({ path, index: true })),
  { path: r.shop, index: shopLaunched },
  // Transactional pages: published for users, never indexed.
  { path: r.checkout, index: false },
  { path: r.thanks, index: false },
  { path: r.intake, index: false },
  // One static page per catalogue service; indexable together with the shop.
  ...shopItems.map(item => ({ path: productPath(item), index: shopLaunched })),
  // Private operator shell; identity protection is enforced by Cloudflare Access at deployment.
  { path: "/ops/email", index: false },
  ...serviceSlugs.map(slug => ({ path: servicePath(slug), index: true })),
  ...projectRegistry.map(record => ({
    path: projectPath(record.slug),
    index: record.kind === "technology" || getEditorialStory(record.slug)?.confidence === "documented",
  })),
];
export const redirectEntries = [
  ...Object.entries(legacyRedirects),
  ...projectRegistry.filter(record => record.kind === "technology").map(record => [
    "/work/technology/" + record.slug, projectPath(record.slug),
  ] as const),
];
