/** Owner-supplied identity, reconciled against the site's published contact channels.
 * Address/legal attribution discrepancy is recorded in docs/email-design-acceptance.md.
 */
export const emailBrand = {
  name: "Aiwa Media Group",
  legalName: "Al Wasl Integrated Business LLC",
  tagline: "BEYOND THE NOISE.",
  address: ["Office 308 · Aseel Business Center", "Ruwi, Muscat 112, Oman"],
  telephone: "+968 9613 8461",
  telephoneHref: "tel:+96896138461",
  website: "https://aiwamediagroup.com",
  contact: "https://aiwamediagroup.com/contact",
  privacy: "https://aiwamediagroup.com/legal/privacy",
  work: "https://aiwamediagroup.com/work",
  logo: "https://aiwamediagroup.com/branding/email/aiwa-logo.png",
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/aiwamediagroup.om/" },
    { label: "Facebook", url: "https://www.facebook.com/aiwamediagroup.om/" },
    { label: "WhatsApp", url: "https://wa.link/emp9fe" },
    { label: "YouTube", url: "https://www.youtube.com/channel/UCw2v7Jnvb8qrrgaTNkTuVbQ" },
  ],
} as const;
