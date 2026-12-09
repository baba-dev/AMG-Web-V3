/**
 * Official Aiwa Media Group channels, supplied by the site owner on
 * 2 December 2026. Reuse these values across the footer, contact CTAs,
 * navigation and organization metadata; never fall back to '#' placeholders.
 */
export const salesEmail = "sales@aiwamediagroup.com" as const;
export const salesEmailHref = `mailto:${salesEmail}` as const;
export const aiwaWhatsAppHref = "https://wa.link/emp9fe" as const;

export const aiwaSocialProfiles = [
  { name: "Facebook", href: "https://www.facebook.com/aiwamediagroup.om/" },
  { name: "X", href: "https://x.com/aiwamediagroup/" },
  { name: "YouTube", href: "https://www.youtube.com/channel/UCw2v7Jnvb8qrrgaTNkTuVbQ" },
  { name: "Instagram", href: "https://www.instagram.com/aiwamediagroup.om/" },
  { name: "WhatsApp", href: aiwaWhatsAppHref },
] as const;

// WhatsApp is a direct conversation link, not an identifying social profile.
export const aiwaProfileIdentityUrls = aiwaSocialProfiles
  .filter((profile) => profile.name !== "WhatsApp")
  .map((profile) => profile.href);

/** Explicit direct-email fallback for website-originated enquiries; not a replacement for published departmental contacts. */
export const websiteEnquiryMailto = "mailto:imaad@aiwamediagroup.com?cc=sameer@aiwamediagroup.com" as const;
