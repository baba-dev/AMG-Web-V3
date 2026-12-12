/** Single source of truth for the /portfolio/campaigns reel. Checked by scripts/campaigns-portfolio-data-check.mjs. */
export type ProgramId = "marketing" | "digital-advertising" | "brand-identity" | "events";

export type CampaignMedia = { src: string; preview: string; alt: string; title: string };

export type CampaignProgram = {
  id: ProgramId; number: string; label: string; headline: string;
  body: readonly [string, string]; href: string; linkLabel: string;
  /** Lane colour: artwork and thin accents only. Digital advertising is a derived sky blue so it sits apart from the three specialism accents. */
  lane: string; gallery: readonly CampaignMedia[]; hasBookingCta: boolean;
};

const shot = (name: string, title: string, alt: string): CampaignMedia => ({
  src: `/media/campaigns-portfolio/${name}-1536.webp`,
  preview: `/media/campaigns-portfolio/${name}-720.webp`,
  title, alt,
});

export const campaignsPortfolio = {
  rootId: "campaigns-portfolio",
  kicker: "PORTFOLIO / CAMPAIGNS",
  heroHeadline: ["CAMPAIGNS", "THAT MOVE."],
  heroLine: "The city doesn’t stop at sunset. After Hours is a coffee campaign for Muscat’s night owls.",
  bookHref: "/contact/book",
  bookLabel: "Book a consultation",
  programs: [
    { id: "marketing", number: "01", label: "Marketing", headline: "Coffee after dark.",
      body: ["We start with the people still out when the streetlights come on.", "Flash portraits and a pocket zine set the tone for the posters."],
      href: "/services/marketing", linkLabel: "See Marketing", lane: "#f59abb", hasBookingCta: true,
      gallery: [
        shot("spread", "The night edition", "An open After Hours zine, portraits and crescent stickers on a steel table."),
        shot("ride", "Coffee to go", "A man in a kumma leans out of a car window with an orange coffee cup."),
        shot("posters", "Street posters", "Sunlight and palm shadows fall across three torn coffee posters."),
      ] },
    { id: "digital-advertising", number: "02", label: "Digital advertising", headline: "One cup. Three screens.",
      body: ["A cup fills the skyline at dusk.", "We crop in for the phone and let the orange glow against black along the waterfront."],
      href: "/services/digital-advertising", linkLabel: "See Digital advertising", lane: "#8fd3ff", hasBookingCta: false,
      gallery: [
        shot("billboard", "Roadside", "An orange After Hours billboard above passing traffic at dusk."),
        shot("phone", "Vertical ad", "A phone displays a coffee ad against blurred city lights."),
        shot("display", "Waterfront", "An illuminated coffee poster stands beside a palm on the promenade."),
      ] },
    { id: "brand-identity", number: "03", label: "Brand & identity", headline: "Follow the crescent.",
      body: ["We pair a black crescent with tightly stacked type.", "On a canvas bag we leave the fabric bare and print the moon in orange."],
      href: "/services/branding", linkLabel: "See Branding", lane: "#cb9e6c", hasBookingCta: false,
      gallery: [
        shot("packaging", "Coffee packaging", "Orange and black coffee bags stand beside a matching ribbed cup."),
        shot("paper", "Paper and ink", "Thick orange cards, round coasters and crescent stickers catch the side light."),
        shot("tote", "Canvas edition", "A cream After Hours tote hangs over a denim jacket at a night market."),
      ] },
    { id: "events", number: "04", label: "Events", headline: "Meet under the palms.",
      body: ["An orange coffee bar lights up the courtyard.", "We put the tables close enough to hear the oud over the espresso machine."],
      href: "/services/events", linkLabel: "See Events", lane: "#c3eb6a", hasBookingCta: false,
      gallery: [
        shot("popup", "The courtyard", "An orange coffee kiosk glows beneath string lights in a palm-lined courtyard."),
        shot("pour", "At the bar", "Espresso pours from a chrome machine into an orange After Hours cup."),
        shot("crowd", "The late table", "Friends laugh over coffee with an oud player in the background."),
      ] },
  ],
  finale: {
    line: "Tell us what you are planning.",
    body: "Book a call and we will talk it through with you.",
    links: [{ label: "See our work", href: "/work" }, { label: "Case studies", href: "/work/case-studies" }],
  },
} as const satisfies {
  rootId: string; kicker: string; heroHeadline: readonly [string, string]; heroLine: string; bookHref: "/contact/book"; bookLabel: string;
  programs: readonly CampaignProgram[]; finale: { line: string; body: string; links: readonly { label: string; href: string }[] };
};
