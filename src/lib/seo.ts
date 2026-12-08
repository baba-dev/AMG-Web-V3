import type { Metadata } from "next";

/**
 * Static export uses a build-time origin. Until production cutover is approved,
 * default to the current V3 host. Set AIWA_SITE_ORIGIN explicitly for production.
 * No runtime request/host dependence (Cloudflare Pages static output).
 */
const configured = process.env.AIWA_SITE_ORIGIN || "https://next.aiwamediagroup.com";
const origin = new URL(configured);
if (origin.protocol !== "https:" || origin.pathname !== "/" || origin.search || origin.hash || origin.username || origin.password || origin.port) {
  throw new Error("AIWA_SITE_ORIGIN must be an HTTPS origin, without a path, query or fragment");
}
export const siteOrigin = origin.origin;

export function canonicalPath(path: string): string {
  if (!/^\/(?!\/)/.test(path) || /[?#\\]/.test(path) || path.includes("//") || path.split("/").some(s => s === "." || s === "..")) {
    throw new Error("Invalid canonical path: " + path);
  }
  return path.replace(/\/+$/, "") || "/";
}

export function siteUrl(path: string): string {
  return new URL(canonicalPath(path), siteOrigin).href;
}

/** Use per page; never set a homepage canonical in the shared layout. */
export function pageMetadata(path: string, metadata: Metadata): Metadata {
  const url = siteUrl(path);
  return {
    ...metadata,
    alternates: { ...metadata.alternates, canonical: url },
    twitter: {
      card: "summary_large_image", site: "@aiwamediagroup",
      ...(typeof metadata.title === "string" ? { title: metadata.title } : {}),
      ...(metadata.description ? { description: metadata.description } : {}),
      images: [siteUrl("/branding/aiwa-logo.webp")],
      ...metadata.twitter,
    },
    openGraph: {
      type: "website",
      ...(typeof metadata.title === "string" ? { title: metadata.title } : {}),
      ...(metadata.description ? { description: metadata.description } : {}),
      siteName: "Aiwa Media Group",
      images: [{ url: siteUrl("/branding/aiwa-logo.webp"), width: 480, height: 172, alt: "Aiwa Media Group" }],
      ...metadata.openGraph,
      url,
    },
  };
}
