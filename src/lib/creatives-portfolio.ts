/** Single source of truth for the /portfolio/creatives story. Checked by scripts/creatives-portfolio-data-check.mjs. */
export type ChapterId = "design" | "photography" | "film" | "motion" | "social" | "events";

export type CreativesMedia = { src: string; alt: string; width: number; height: number; caption: string; provenance: string };

export type CreativesChapter = {
  id: ChapterId; number: string; verb: string; discipline: string; headline: string;
  body: readonly [string, string]; media: CreativesMedia | null; slot: string;
};

const placeholder = (id: ChapterId, alt: string): CreativesMedia => ({
  src: `/media/creatives-portfolio/placeholder-${id}.svg`, alt, width: 1200, height: 800,
  caption: "Placeholder image. Real work goes here once it is cleared for publication.",
  provenance: "Original placeholder illustration made for this page; not client work.",
});

export const creativesPortfolio = {
  rootId: "creatives-portfolio",
  kicker: "PORTFOLIO / CREATIVES",
  heroHeadline: ["MADE WITH", "HEART."],
  intro: "We make things people stop scrolling for. Here is how one gets made, from the first scribble to the last light cue.",
  chapters: [
    { id: "design", number: "01", verb: "Brief", discipline: "Design", headline: "We start with a pile of ideas.",
      body: ["We sketch before we polish, in Arabic and English, on paper and on screen.", "Then we sort the pile until one idea is loud enough to carry the whole campaign."],
      media: placeholder("design", "Placeholder illustration of a layout sketch: a page with a colour block, text lines and a ring."),
      slot: "Your footage here: a layout, identity or campaign design." },
    { id: "photography", number: "02", verb: "Shoot", discipline: "Photography", headline: "Then we go looking for the light.",
      body: ["We chase the detail that makes a product, a place or a person feel real.", "Our favourite frames are the ones nobody planned."],
      media: placeholder("photography", "Placeholder illustration of a camera viewfinder with focus rings and corner brackets."),
      slot: "Your footage here: a campaign, product or editorial photograph." },
    { id: "film", number: "03", verb: "Roll", discipline: "Film", headline: "Quiet on set. Rolling.",
      body: ["We plan every shot, then leave room for the moment we could not plan.", "Our crew keeps the energy up so the people on camera can be themselves."],
      media: placeholder("film", "Placeholder illustration of a strip of film frames fading from bright to dark."),
      slot: "Your footage here: a film clip or behind-the-scenes still." },
    { id: "motion", number: "04", verb: "Cut", discipline: "Motion", headline: "We find the rhythm in the edit.",
      body: ["We cut to the beat of the idea, trimming until every second earns its place.", "Our motion work gives a still message a pulse."],
      media: placeholder("motion", "Placeholder illustration of an animation curve with three keyframe diamonds on a timeline."),
      slot: "Your footage here: a motion graphic or animation reel." },
    { id: "social", number: "05", verb: "Release", discipline: "Social", headline: "Made for the thumb, not the thumbnail.",
      body: ["We shape one idea into the formats people actually watch, from stories to square posts.", "Our captions sound like a person, because they are written by one."],
      media: placeholder("social", "Placeholder illustration of a phone screen with smaller format tiles around it."),
      slot: "Your footage here: a social-first campaign set." },
    { id: "events", number: "06", verb: "Live", discipline: "Events", headline: "And then it is in the room.",
      body: ["We bring the work off the screen and into the place where people gather.", "When the lights go up, we are the ones watching the crowd, not the stage."],
      media: placeholder("events", "Placeholder illustration of stage light beams over a row of silhouetted guests."),
      slot: "Your footage here: an event photograph or highlight film." },
  ],
  finale: {
    line: "Roll credits.",
    links: [
      { label: "See selected work", href: "/work" },
      { label: "Read the case studies", href: "/work/case-studies" },
    ],
  },
  conceptNote: "Placeholder artwork and original illustration. Not client deliverables.",
} as const satisfies { rootId: string; kicker: string; heroHeadline: readonly [string, string]; intro: string; chapters: readonly CreativesChapter[]; finale: { line: string; links: readonly { label: string; href: string }[] }; conceptNote: string };
