/** Single source of truth for the /portfolio/creatives story. Checked by scripts/creatives-portfolio-data-check.mjs. */
export type ChapterId = "design" | "photography" | "film" | "motion" | "social" | "events";

export type CreativesMedia = { src: string; smallSrc: string; alt: string; width: number; height: number; caption: string; provenance: string };

export type CreativesChapter = {
  id: ChapterId; number: string; verb: string; discipline: string; headline: string;
  body: readonly [string, string]; media: CreativesMedia;
};

const highTide = (id: ChapterId, alt: string, caption: string): CreativesMedia => ({
  src: `/media/creatives-portfolio/high-tide-${id}-1440.webp`,
  smallSrc: `/media/creatives-portfolio/high-tide-${id}-720.webp`,
  alt, width: 1440, height: 960, caption: `High Tide / ${caption}`,
  provenance: "AI-generated concept artwork for the Creatives portfolio.",
});

export const creativesPortfolio = {
  rootId: "creatives-portfolio",
  kicker: "PORTFOLIO / CREATIVES",
  heroHeadline: ["MADE WITH", "HEART."],
  intro: "What could a sardine become? In High Tide, our concept for an Omani coastal arts festival, we follow it from a sketchbook to a courtyard wall.",
  chapters: [
    { id: "design", number: "01", verb: "Brief", discipline: "Design", headline: "We start with a pile of ideas.",
      body: ["We sketch before we polish, in Arabic and English, on paper and on screen.", "Then we sort the pile until one idea is loud enough to carry the whole campaign."],
      media: highTide("design", "A sketchbook pairs pencil studies of sardines with a blue fish, a red sun and the words High Tide.", "First marks in cobalt and vermilion") },
    { id: "photography", number: "02", verb: "Shoot", discipline: "Photography", headline: "Then we go looking for the light.",
      body: ["We chase the detail that makes a product, a place or a person feel real.", "Our favourite frames are the ones nobody planned."],
      media: highTide("photography", "Silver sardines lie on crushed ice beside a red net in a blue crate.", "Still life at the fish market") },
    { id: "film", number: "03", verb: "Roll", discipline: "Film", headline: "Quiet on set. Rolling.",
      body: ["We plan every shot, then leave room for the moment we could not plan.", "Our crew keeps the energy up so the people on camera can be themselves."],
      media: highTide("film", "A fisherman casts a red net against the rising sun off a rocky coast.", "Opening shot at dawn") },
    { id: "motion", number: "04", verb: "Cut", discipline: "Motion", headline: "We find the rhythm in the edit.",
      body: ["We cut to the beat of the idea, trimming until every second earns its place.", "Our motion work gives a still message a pulse."],
      media: highTide("motion", "A halftone sardine trails layers of torn paper as it leaps across a red sun.", "A leap in stop motion") },
    { id: "social", number: "05", verb: "Release", discipline: "Social", headline: "Made for the thumb, not the thumbnail.",
      body: ["We shape one idea into the formats people actually watch, from stories to square posts.", "Our captions sound like a person, because they are written by one."],
      media: highTide("social", "Three story cards show the High Tide lettering, a fishing boat and a school of blue sardines.", "A story in three swipes") },
    { id: "events", number: "06", verb: "Live", discipline: "Events", headline: "And then it is in the room.",
      body: ["We bring the work off the screen and into the place where people gather.", "When the lights go up, we are the ones watching the crowd, not the stage."],
      media: highTide("events", "An audience watches a giant sardine projected onto a courtyard wall at dusk.", "Projection study for closing night") },
  ],
  finale: {
    line: "Roll credits.",
    links: [
      { label: "See selected work", href: "/work" },
      { label: "Read the case studies", href: "/work/case-studies" },
    ],
  },
  conceptNote: "High Tide is a fictional festival. All six images are AI-generated concept studies.",
} as const satisfies { rootId: string; kicker: string; heroHeadline: readonly [string, string]; intro: string; chapters: readonly CreativesChapter[]; finale: { line: string; links: readonly { label: string; href: string }[] }; conceptNote: string };
