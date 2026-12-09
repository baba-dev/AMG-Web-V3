/**
 * Contact console: pure logic for the single "every way in" form. Channels map onto the existing /api/enquiry kinds
 * (project, general, collaboration, careers, product, booking), so the server contract and email templates are unchanged.
 */
import { bookingAgents, noteLimit, topics, type AgentId, type Topic } from "./booking";

export const channelIds = ["project", "meeting", "question", "collab", "careers", "product"] as const;
export type ChannelId = (typeof channelIds)[number];
export type EnquiryKind = "project" | "booking" | "general" | "collaboration" | "careers" | "product";

export type Channel = Readonly<{
  id: ChannelId; index: number; kind: EnquiryKind; label: string; short: string; hook: string; briefTitle: string; briefPlaceholder: string;
  /** Shader pattern index, see the ogl scene. */
  mode: number;
}>;

export const channels: readonly Channel[] = [
  { id: "project", index: 0, kind: "project", label: "Start a project", short: "PROJECT", hook: "A brand, a campaign, a build.", briefTitle: "What are we making?", briefPlaceholder: "The idea, the audience, what success looks like. Rough is fine.", mode: 0 },
  { id: "meeting", index: 1, kind: "booking", label: "Book a meeting", short: "MEETING", hook: "Thirty minutes, Muscat time.", briefTitle: "Pick the moment.", briefPlaceholder: "", mode: 1 },
  { id: "question", index: 2, kind: "general", label: "Ask a question", short: "QUESTION", hook: "Quick, human, no forms to fear.", briefTitle: "What would you like to know?", briefPlaceholder: "Ask anything. We read every message.", mode: 2 },
  { id: "collab", index: 3, kind: "collaboration", label: "Collaborate", short: "COLLAB", hook: "Studios, creators, fellow agencies.", briefTitle: "What could we build together?", briefPlaceholder: "Who you are, what you make, and where we might fit.", mode: 3 },
  { id: "careers", index: 4, kind: "careers", label: "Join Aiwa", short: "CAREERS", hook: "Curious people welcome.", briefTitle: "Tell us about you.", briefPlaceholder: "Your craft, what you want to work on, and a link to your portfolio or profile.", mode: 4 },
  { id: "product", index: 5, kind: "product", label: "Software & products", short: "PRODUCT", hook: "SaaS, shop and systems.", briefTitle: "Which product, and what do you need?", briefPlaceholder: "The product or service you are asking about and what you want to do with it.", mode: 5 },
] as const;

export const serviceChoices = [
  { id: "brand", label: "Brand identity" },
  { id: "marketing", label: "Campaigns & marketing" },
  { id: "production", label: "Creative production" },
  { id: "digital", label: "Technology" },
  { id: "events", label: "Events" },
] as const;
export const budgetChoices = ["Not decided yet", "Up to OMR 5k", "OMR 5k – 15k", "OMR 15k – 50k", "OMR 50k +"] as const;
export const timelineChoices = ["As soon as possible", "1 – 3 months", "3 – 6 months", "Just exploring"] as const;
export const replyChoices = [
  { id: "email", label: "Email", needsPhone: false },
  { id: "whatsapp", label: "WhatsApp", needsPhone: true },
  { id: "phone", label: "Phone call", needsPhone: true },
] as const;
export type ReplyId = (typeof replyChoices)[number]["id"];

export type ConsoleValues = {
  channel: ChannelId;
  name: string; email: string; phone: string; company: string;
  message: string;
  services: string[]; budget: string; timeline: string;
  reply: ReplyId;
  agent: AgentId; dayIso: string; time: string; topic: Topic | "";
  reference: string; interest: string;
  consent: boolean;
};

export const emptyValues = (channel: ChannelId = "project"): ConsoleValues => ({
  channel, name: "", email: "", phone: "", company: "", message: "", services: [], budget: "", timeline: "", reply: "email",
  agent: bookingAgents.find(a => a.isDefault)?.id ?? bookingAgents[0].id, dayIso: "", time: "", topic: "", reference: "", interest: "", consent: false,
});

export const channelById = (id: ChannelId): Channel => channels.find(c => c.id === id) ?? channels[0];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MESSAGE_MAX = 2600;
export const MESSAGE_MIN = 10;

const oneLine = (s: string) => s.replace(/[\r\n\0]+/g, " ").replace(/\s+/g, " ").trim();

/** Field name to message. Empty object means ready to send. */
export function validateConsole(v: ConsoleValues): Record<string, string> {
  const e: Record<string, string> = {};
  const isMeeting = v.channel === "meeting";
  if (isMeeting) {
    if (!v.dayIso) e.dayIso = "Choose a day.";
    if (!v.time) e.time = "Choose a time.";
    if (!v.topic) e.topic = "Choose what the meeting is about.";
    if (v.message.length > noteLimit) e.message = `Keep the note to ${noteLimit} characters or fewer.`;
  } else {
    const len = v.message.trim().length;
    if (len < MESSAGE_MIN) e.message = len === 0 ? "Tell us a little about it." : `Add a little more (at least ${MESSAGE_MIN} characters).`;
    if (v.message.length > MESSAGE_MAX) e.message = `Keep it to ${MESSAGE_MAX} characters or fewer.`;
  }
  if (!oneLine(v.name)) e.name = "Enter your name.";
  if (!v.email.trim()) e.email = "Enter your email address.";
  else if (!emailPattern.test(v.email.trim())) e.email = "Enter a valid email address.";
  const needsPhone = !isMeeting && (replyChoices.find(r => r.id === v.reply)?.needsPhone ?? false);
  if (needsPhone && !/\d{6,}/.test(v.phone.replace(/[^\d]/g, ""))) e.phone = "Add the number we should use.";
  return e;
}

/** 0..1 completeness over the fields that gate sending; drives the signal strength in the scene and the readout. */
export function chargeOf(v: ConsoleValues): number {
  const isMeeting = v.channel === "meeting";
  const checks = isMeeting
    ? [!!v.dayIso, !!v.time, !!v.topic, !!oneLine(v.name), emailPattern.test(v.email.trim())]
    : [v.message.trim().length >= MESSAGE_MIN, !!oneLine(v.name), emailPattern.test(v.email.trim()),
       !(replyChoices.find(r => r.id === v.reply)?.needsPhone) || /\d{6,}/.test(v.phone.replace(/[^\d]/g, ""))];
  return checks.filter(Boolean).length / checks.length;
}

/** The enquiry text sent to the team. Detail lines come after the visitor's own words. Always well under the server's 4000 cap. */
export function composeMessage(v: ConsoleValues, serviceLabel: (id: string) => string = id => id): string {
  const reply = replyChoices.find(r => r.id === v.reply) ?? replyChoices[0];
  const lines = [
    v.message.trim(),
    "",
    v.channel === "project" && v.services.length ? "Services: " + v.services.map(serviceLabel).join(", ") : "",
    v.channel === "project" && v.budget ? "Budget: " + v.budget : "",
    v.channel === "project" && v.timeline ? "Timeline: " + v.timeline : "",
    v.company.trim() ? "Company: " + oneLine(v.company) : "",
    "Preferred reply: " + reply.label + (reply.needsPhone && v.phone.trim() ? " (" + oneLine(v.phone) + ")" : ""),
    v.reference ? "Portfolio reference: " + v.reference : "",
    v.interest ? "Area of interest: " + v.interest : "",
  ];
  return lines.filter((l, i) => l || i === 1).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Body for POST /api/enquiry (the id and Turnstile token are added by the submission hook). */
export function buildPayload(v: ConsoleValues, serviceLabel?: (id: string) => string): Record<string, unknown> {
  const channel = channelById(v.channel);
  if (channel.kind === "booking") {
    return { kind: "booking", agent: v.agent, dayIso: v.dayIso, time: v.time, topic: v.topic, name: oneLine(v.name), email: v.email.trim(), company: oneLine(v.company), phone: oneLine(v.phone), note: v.message.trim().slice(0, noteLimit), website: "" };
  }
  return { kind: channel.kind, name: oneLine(v.name), email: v.email.trim(), message: composeMessage(v, serviceLabel), website: "" };
}

export { topics, bookingAgents };
