import { siteOrigin } from "./seo";

const oldOrigins = new Set(["https://aiwamediagroup.com","https://www.aiwamediagroup.com"]);
const proposedArchive = "https://legacy.aiwamediagroup.com";

/**
 * Keep old publication URLs in evidence data. Change only rendered source links
 * when the main domain becomes V3, so a reference never redirects to itself.
 * The archive host is prospective until live migration acceptance succeeds.
 */
export function legacyArchiveOrigin() {
  const configured=process.env.AIWA_LEGACY_ARCHIVE_ORIGIN;
  if(configured && configured !== proposedArchive)throw new Error("AIWA_LEGACY_ARCHIVE_ORIGIN must be the approved legacy.aiwamediagroup.com HTTPS origin");
  if(oldOrigins.has(siteOrigin)&&!configured)throw new Error("Apex/www build requires a verified legacy evidence archive: set AIWA_LEGACY_ARCHIVE_ORIGIN after approval");
  return configured;
}
export function legacyEvidenceHref(href:string) {
  const u=new URL(href);
  if(!oldOrigins.has(u.origin)||!oldOrigins.has(siteOrigin))return href;
  const archive=legacyArchiveOrigin();
  if(!archive)throw new Error("Missing legacy archive");
  return archive+u.pathname+u.search+u.hash;
}
