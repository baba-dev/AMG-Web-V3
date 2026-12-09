/**
 * Events: the reader-first sections below the pinned stage. Same rules as `src/lib/events.ts`: only owner-confirmed
 * pillars and Aiwa's published event offering; no digits, named clients or events, ticketing, venue booking, catering,
 * audio-visual hire, staffing, sponsorship sales, attendance claims or real-event media. Copy awaits owner approval.
 * Counters and "01 / 03" style labels are produced at render time, so this data holds no digits.
 */
export type RunOfShowNode = Readonly<{ id: "idea" | "brand" | "format" | "production" | "capture"; label: string; line: string }>;
export type ScopeRow = Readonly<{ id: string; name: string; line: string }>;
export type ProcessStep = Readonly<{ id: string; name: string; line: string }>;

export const eventsSections = {
  idea: {
    kicker: "THE IDEA",
    title: "An event is a story people step into.",
    body: [
      "A live moment works when the idea, the setting and the production pull in the same direction. We start with the community and the occasion, then shape everything else around them.",
      "Aiwa's event-creative offering brings identity, content and orchestration together, so what people see and remember feels like one piece of work.",
    ],
    nodes: [
      { id: "idea", label: "Idea", line: "The reason to gather." },
      { id: "brand", label: "Brand", line: "The look people recognize." },
      { id: "format", label: "Format", line: "The shape of the occasion." },
      { id: "production", label: "Production", line: "Every cue in place." },
      { id: "capture", label: "Capture", line: "The moment, kept." },
    ] as readonly RunOfShowNode[],
  },
  scope: {
    kicker: "THE SCOPE",
    title: "What we take on.",
    note: "Scope is agreed for each event.",
    rows: [
      { id: "plan", name: "Experiential planning", line: "Creative formats for live brand and audience engagement." },
      { id: "brand", name: "Branded experiences", line: "Experiences designed around your identity, so the brand is something people step into, not only something they see." },
      { id: "esports", name: "Esports event orchestration", line: "Aiwa lists esports-event orchestration in its public events offering." },
      { id: "production", name: "Event production", line: "Planning, coordination and event-day support." },
      { id: "coverage", name: "Coverage and content", line: "Photo and video coverage, plus the creative assets and communication formats around the event." },
    ] as readonly ScopeRow[],
  },
  process: {
    kicker: "HOW WE WORK",
    title: "From the first idea to the last cue.",
    steps: [
      { id: "community", name: "Start with the community.", line: "Understand the audience and the kind of experience they will value." },
      { id: "shape", name: "Shape the event.", line: "Plan a creative idea, visual system and format appropriate to the occasion." },
      { id: "make", name: "Make it happen.", line: "Coordinate the event, production and communication requirements." },
    ] as readonly ProcessStep[],
  },
  proof: {
    kicker: "IN PRACTICE",
    title: "Honest about the evidence.",
    body: [
      "Aiwa's published case studies document press and live media support at a client launch. We do not yet have a standalone, independently verified event case study on this site, and we will not present unrelated work as one.",
    ],
    link: { label: "EXPLORE DOCUMENTED WORK", href: "/work/case-studies" },
  },
  brief: {
    kicker: "BEFORE WE TALK",
    title: "What to bring to a first conversation.",
    prompts: [
      "The occasion, and who it is for.",
      "The feeling you want people to leave with.",
      "Any brand or identity it should carry.",
      "Where you want it to be remembered: in the room, on screen, in the feed.",
    ],
    primary: { label: "START A CONVERSATION", href: "/contact#enquiries" },
    secondary: { label: "BOOK A MEETING", href: "/contact/book" },
  },
} as const;
