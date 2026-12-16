import type { Metadata } from "next";

/**
 * Static export uses a build-time origin. The default is the V3 preview host
 * for local builds; production must explicitly set AIWA_SITE_ORIGIN to the apex.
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

/** Default 1200x630 social card (original artwork); pages with their own media override it. */
export const socialCard = { path: "/branding/aiwa-social-card.webp", width: 1200, height: 630, alt: "Aiwa Media Group: Beyond the Noise. Creative, digital and technology agency in Muscat, Oman." } as const;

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
      images: [siteUrl(socialCard.path)],
      ...metadata.twitter,
    },
    openGraph: {
      type: "website",
      ...(typeof metadata.title === "string" ? { title: metadata.title } : {}),
      ...(metadata.description ? { description: metadata.description } : {}),
      siteName: "Aiwa Media Group",
      images: [{ url: siteUrl(socialCard.path), width: socialCard.width, height: socialCard.height, alt: socialCard.alt }],
      ...metadata.openGraph,
      url,
    },
  };
}
