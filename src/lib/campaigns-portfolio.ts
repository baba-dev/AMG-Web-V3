/** Single source of truth for the /portfolio/campaigns reel. Checked by scripts/campaigns-portfolio-data-check.mjs. */
export type ProgramId = "marketing" | "digital-advertising" | "brand-identity" | "events";

export type CampaignMedia = { src: string; alt: string; width: 1200; height: 800 };

export type CampaignProgram = {
  id: ProgramId; number: string; label: string; headline: string;
  body: readonly [string, string]; href: string; linkLabel: string;
  /** Lane colour: artwork and thin accents only. Digital advertising is a derived sky blue so it sits apart from the three specialism accents. */
  lane: string; media: CampaignMedia; hasBookingCta: boolean;
};

const placeholder = (id: ProgramId, alt: string): CampaignMedia => ({
  src: `/media/campaigns-portfolio/placeholder-${id}.svg`, alt, width: 1200, height: 800,
});

export const campaignsPortfolio = {
  rootId: "campaigns-portfolio",
  kicker: "PORTFOLIO / CAMPAIGNS",
  heroHeadline: ["CAMPAIGNS", "THAT MOVE."],
  heroLine: "Marketing, advertising, brand and events, planned together and run by one team.",
  bookHref: "/contact/book",
  bookLabel: "Book a consultation",
  programs: [
    { id: "marketing", number: "01", label: "Marketing", headline: "A plan, then the content to carry it.",
      body: ["We plan campaigns, run your social channels and make the content that goes in them.", "You get one team that knows the whole story, from the first post to the last."],
      href: "/services/marketing", linkLabel: "See Marketing", lane: "#f59abb", hasBookingCta: true,
      media: placeholder("marketing", "Placeholder illustration of concentric rings spreading from a bright centre.") },
    { id: "digital-advertising", number: "02", label: "Digital advertising", headline: "Ads people actually look at.",
      body: ["We make the creative and manage paid campaigns across the channels your customers use.", "We watch what works and move the budget to it."],
      href: "/services/digital-advertising", linkLabel: "See Digital advertising", lane: "#8fd3ff", hasBookingCta: false,
      media: placeholder("digital-advertising", "Placeholder illustration of five bars climbing from left to right.") },
    { id: "brand-identity", number: "03", label: "Brand & identity", headline: "A look that is clearly yours.",
      body: ["We build logos, colours, type and the rules that keep them consistent.", "Your brand looks the same on a shopfront, a feed and a stand."],
      href: "/services/branding", linkLabel: "See Branding", lane: "#cb9e6c", hasBookingCta: false,
      media: placeholder("brand-identity", "Placeholder illustration of a square frame with crossing lines and a solid circle.") },
    { id: "events", number: "04", label: "Events", headline: "The day it all comes together.",
      body: ["We plan the event, make the creative and run the room on the day.", "Stage, screens, schedule and guests, handled by one team."],
      href: "/services/events", linkLabel: "See Events", lane: "#c3eb6a", hasBookingCta: false,
      media: placeholder("events", "Placeholder illustration of a spotlight cone over a small crowd of dots.") },
  ],
  finale: {
    line: "Tell us what you are planning.",
    body: "Book a call and we will talk it through with you.",
    links: [{ label: "See our work", href: "/work" }, { label: "Case studies", href: "/work/case-studies" }],
  },
  placeholderNote: "Placeholder images. Real campaign work goes here once it is ready to publish.",
} as const satisfies {
  rootId: string; kicker: string; heroHeadline: readonly [string, string]; heroLine: string; bookHref: "/contact/book"; bookLabel: string;
  programs: readonly CampaignProgram[]; finale: { line: string; body: string; links: readonly { label: string; href: string }[] }; placeholderNote: string;
};
