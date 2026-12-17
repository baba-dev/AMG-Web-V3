/**
 * IT Support: the reader-first sales sections below the pinned stage. Same owner rules as `src/lib/it-support.ts`:
 * only the five confirmed pillars (cloud and hosting, business email, application care, systems review, connected
 * monitoring). Not offered, and never to appear here: helpdesk or device support, office networks or cabling,
 * response-time or uptime promises, 24/7 cover, certifications or partner tiers, security guarantees. No numbers,
 * metrics, prices or client deployments. Copy awaits owner approval.
 * "01 / 05" style labels are produced at render time, so this data holds no digits.
 */
export type OfferId = "cloud" | "email" | "apps" | "review" | "monitor";
export type Outcome = Readonly<{ id: string; name: string; line: string }>;
export type Offer = Readonly<{ id: OfferId; name: string; outcome: string; covers: readonly string[] }>;
export type Step = Readonly<{ id: string; name: string; line: string }>;

export const itSupportSections = {
  promise: {
    kicker: "THE PROMISE",
    title: "Technology should be the quiet part of your business.",
    body: [
      "Your website, your email, your apps and your systems only get noticed when they stop working. Our job is to make sure the noticing happens as rarely as possible, and that someone who understands how it was built is looking after it.",
      "Aiwa designs and builds websites, applications and management systems. IT Support & Cloud Operations is how we keep them, and the infrastructure around them, running well after launch.",
    ],
    outcomes: [
      { id: "owner", name: "One accountable team", line: "The people who built it are the people who look after it." },
      { id: "scope", name: "Scope agreed up front", line: "You know what is covered before the work starts." },
      { id: "plain", name: "Plain-language answers", line: "Clear recommendations, not jargon." },
    ] as readonly Outcome[],
  },
  offers: {
    kicker: "WHAT YOU GET",
    title: "Five ways we keep business moving.",
    note: "Scope and terms are agreed for each engagement.",
    items: [
      { id: "cloud", name: "Cloud & hosting", outcome: "A solid home for your site, apps and data.", covers: ["Hosting and deployment", "Ongoing cloud operations", "A setup you can grow into"] },
      { id: "email", name: "Business email", outcome: "Email that carries your company name.", covers: ["Business mailboxes on your domain", "Dedicated environments where needed", "Set up and migrated for you"] },
      { id: "apps", name: "Application care", outcome: "Software that keeps getting better, not older.", covers: ["Updates and maintenance", "Troubleshooting when something misbehaves", "Improvements as your needs change"] },
      { id: "review", name: "Systems review", outcome: "A clear picture before any big decision.", covers: ["Assessment of applications, data and infrastructure", "Advice before integration, migration or replacement", "Recommendations in plain language"] },
      { id: "monitor", name: "Connected monitoring", outcome: "Every site on one screen.", covers: ["Central view of sensors, power and video", "Built for businesses with more than one location", "Designed with the hardware on your premises"] },
    ] as readonly Offer[],
  },
  process: {
    kicker: "HOW WE WORK",
    title: "Look first. Then look after it.",
    steps: [
      { id: "review", name: "Review what you have.", line: "We assess your applications, data and infrastructure before recommending a single change." },
      { id: "setup", name: "Set it up properly.", line: "Hosting, email and deployment configured to fit the way your team actually works." },
      { id: "care", name: "Care for it over time.", line: "Updates, troubleshooting and improvements, with scope and responsibilities agreed up front." },
    ] as readonly Step[],
  },
  fit: {
    kicker: "IS THIS FOR YOU?",
    title: "A good fit if any of these sound familiar.",
    prompts: [
      "Your company email still lives on a personal address.",
      "Your website or app was built once and has not been looked after since.",
      "You inherited systems and nobody is sure how they fit together.",
      "You are planning a migration, an integration or a replacement and want a second opinion first.",
      "You run more than one site and want to see them all in one place.",
    ],
  },
  proof: {
    kicker: "WHY AIWA",
    title: "We build technology. That is why we can look after it.",
    body: [
      "Aiwa is a Muscat-based creative and technology group. Our published offering spans websites, applications, management systems, cloud and DevOps, and business email hosting, so support starts from knowing how the work is made.",
    ],
    link: { label: "SEE OUR DEVELOPMENT WORK", href: "/portfolio/development" },
  },
  brief: {
    kicker: "BEFORE WE TALK",
    title: "What to bring to a first conversation.",
    prompts: [
      "What you run today: sites, apps, email, systems.",
      "What is working, and what keeps getting in the way.",
      "Where you are heading in the next year.",
      "Anything you are considering changing, moving or replacing.",
    ],
    primary: { label: "START A CONVERSATION", href: "/contact#enquiries" },
    secondary: { label: "BOOK A MEETING", href: "/contact/book" },
  },
} as const;
