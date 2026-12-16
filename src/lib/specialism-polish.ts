import { creativeDisciplines } from "./creatives";

/** Per-specialism editorial layer: calligraphy words (existing traces only) and an original statement. */
export type SpecialismPolish = Readonly<{
  heroInk: string; ink: string; eyebrow: string; lead: string; emphasis: string;
  /** Ticker words; defaults to the specialism's own capability names. */
  tickerWords?: readonly string[];
  /** First stat label; the number is the length of tickerWords or capabilities. */
  countLabel: string;
}>;

export const specialismPolish: Readonly<Record<string, SpecialismPolish>> = {
  global: { heroInk: "oman", ink: "innovation", eyebrow: "THINK BEYOND THE MAP",
    lead: "Good ideas travel well. We shape brands to be understood", emphasis: "wherever they land.", countLabel: "CAPABILITIES" },
  creatives: { heroInk: "design", ink: "innovation", eyebrow: "THE CRAFT",
    lead: "Ideas are everywhere. The craft is making one", emphasis: "impossible to ignore.",
    tickerWords: creativeDisciplines, countLabel: "CREATIVE DISCIPLINES" },
  corporate: { heroInk: "engineering", ink: "design", eyebrow: "BUSINESS HAS A HUMAN SIDE",
    lead: "Expertise matters most when people understand it. We make complex work", emphasis: "clear and credible.", countLabel: "CAPABILITIES" },
  sports: { heroInk: "innovation", ink: "oman", eyebrow: "THE ENERGY OF LIVE CULTURE",
    lead: "Live culture moves fast. We build content that keeps up with", emphasis: "the energy of the game.", countLabel: "CAPABILITIES" },
  social: { heroInk: "design", ink: "innovation", eyebrow: "MADE FOR THE FEED",
    lead: "The feed is crowded. We make things built to be", emphasis: "stopped for and shared.", countLabel: "CAPABILITIES" },
  marketing: { heroInk: "oman", ink: "innovation", eyebrow: "STRATEGY. CONTENT. CONNECTION.",
    lead: "Attention is earned. We build campaigns that give people a reason to", emphasis: "stop, look and stay.", countLabel: "CAPABILITIES" },
  "web-development": { heroInk: "design", ink: "programming", eyebrow: "BUILT FOR THE BROWSER",
    lead: "A website is the first meeting. We build it to be clear, fast and", emphasis: "worth coming back to.", countLabel: "WEB CAPABILITIES" },
  "app-development": { heroInk: "programming", ink: "innovation", eyebrow: "IN EVERY POCKET",
    lead: "The best apps disappear into the task. We build ones people", emphasis: "actually reach for.", countLabel: "APP CAPABILITIES" },
  "management-systems": { heroInk: "engineering", ink: "tech", eyebrow: "ONE SYSTEM. EVERY DESK.",
    lead: "Stock, sales and staff should tell one story. We connect them into a system", emphasis: "that runs the business.", countLabel: "SYSTEM CAPABILITIES" },
  studio: { heroInk: "innovation", ink: "design", eyebrow: "WHERE STORIES TAKE SHAPE",
    lead: "Stories need room to take shape. We build the place where ideas", emphasis: "become finished work.", countLabel: "CAPABILITIES" },
};
