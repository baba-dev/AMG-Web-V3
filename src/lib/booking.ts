/**
 * Book a Meeting: pure logic. All date maths uses Muscat's fixed UTC+4 offset (Oman has no DST) so results never
 * depend on the host's timezone; `Intl` is used only to express a slot in the visitor's own timezone.
 */

export type AgentId = "mehmoud" | "imaad";
export type BookingAgent = Readonly<{ id: AgentId; name: string; role: string; email: string; initials: string; isDefault?: true }>;

export const bookingAgents: readonly BookingAgent[] = [
  { id: "mehmoud", name: "Mehmoud", role: "Sales Executive", email: "mehmoud@aiwamediagroup.com", initials: "M", isDefault: true },
  { id: "imaad", name: "Imaad", role: "Project Manager", email: "imaad@aiwamediagroup.com", initials: "I" },
];

export const bookingHours = {
  /** Sunday (0) to Thursday (4), Muscat. */
  days: [0, 1, 2, 3, 4],
  open: "09:00",
  close: "17:00",
  slotMinutes: 30,
  leadMinutes: 60,
  horizon: 5,
  utcOffsetMinutes: 240,
} as const;

export const noteLimit = 500;
export const mailtoLimit = 2000;
export const topics = ["Project", "Marketing", "IT and software", "Events", "Something else"] as const;
export type Topic = (typeof topics)[number];

export type Slot = Readonly<{ time: string; startsAt: number }>;
export type BookingDay = Readonly<{ iso: string; weekday: string; day: number; month: string; relative?: "Today" | "Tomorrow" }>;
export type Booking = {
  agent: AgentId; dayIso: string; time: string; name: string; email: string; topic: Topic;
  company?: string; phone?: string; note?: string;
};

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const pad = (n: number) => String(n).padStart(2, "0");
const MIN = 60_000;

/** A Date whose UTC fields read as Muscat wall-clock time. */
const muscatWall = (ms: number) => new Date(ms + bookingHours.utcOffsetMinutes * MIN);
const isoOf = (wall: Date) => `${wall.getUTCFullYear()}-${pad(wall.getUTCMonth() + 1)}-${pad(wall.getUTCDate())}`;
const parseIso = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return { y, m, d }; };
const startOf = (iso: string, time: string) => {
  const { y, m, d } = parseIso(iso); const [h, min] = time.split(":").map(Number);
  return Date.UTC(y, m - 1, d, h, min) - bookingHours.utcOffsetMinutes * MIN;
};
const weekdayOf = (iso: string) => { const { y, m, d } = parseIso(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const addDays = (iso: string, n: number) => { const { y, m, d } = parseIso(iso); return isoOf(new Date(Date.UTC(y, m - 1, d + n))); };

export const formatDay = (iso: string) => { const { m, d } = parseIso(iso); return `${weekdays[weekdayOf(iso)]} ${d} ${months[m - 1]}`; };

export function slotsFor(dayIso: string, now: Date): Slot[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayIso) || !(bookingHours.days as readonly number[]).includes(weekdayOf(dayIso))) return [];
  const [oh, om] = bookingHours.open.split(":").map(Number);
  const [ch, cm] = bookingHours.close.split(":").map(Number);
  const first = oh * 60 + om, last = ch * 60 + cm - bookingHours.slotMinutes;
  const earliest = now.getTime() + bookingHours.leadMinutes * MIN;
  const out: Slot[] = [];
  for (let t = first; t <= last; t += bookingHours.slotMinutes) {
    const time = `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
    const startsAt = startOf(dayIso, time);
    if (startsAt >= earliest) out.push({ time, startsAt });
  }
  return out;
}

export function nextWorkingDays(now: Date): BookingDay[] {
  const today = isoOf(muscatWall(now.getTime()));
  const tomorrow = addDays(today, 1);
  const out: BookingDay[] = [];
  for (let i = 0; i < 21 && out.length < bookingHours.horizon; i++) {
    const iso = addDays(today, i);
    if (slotsFor(iso, now).length === 0) continue;
    const { m, d } = parseIso(iso);
    out.push({ iso, weekday: weekdays[weekdayOf(iso)], day: d, month: months[m - 1], ...(iso === today ? { relative: "Today" as const } : iso === tomorrow ? { relative: "Tomorrow" as const } : {}) });
  }
  return out;
}

const labelIn = (ms: number, timeZone: string) => {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hourCycle: "h23", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? "";
  // Month names come from our own table so they always match `formatDay` ("Sep", never Intl's "Sept").
  return { time: `${get("hour")}:${get("minute")}`, dateLabel: `${get("weekday")} ${Number(get("day"))} ${months[Number(get("month")) - 1]}` };
};

export function localLabel(slot: Slot, timeZone: string): { time: string; dateLabel: string; sameAsMuscat: boolean } {
  let local: { time: string; dateLabel: string };
  try { local = labelIn(slot.startsAt, timeZone); } catch { local = labelIn(slot.startsAt, "UTC"); }
  const w = muscatWall(slot.startsAt);
  const muscat = { time: `${pad(w.getUTCHours())}:${pad(w.getUTCMinutes())}`, dateLabel: formatDay(isoOf(w)) };
  return { ...local, sameAsMuscat: local.time === muscat.time && local.dateLabel === muscat.dateLabel };
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Field name to message. Empty object means valid. Pass `now` to also reject slots that are past, too soon or off-hours. */
export function validateBooking(b: Partial<Booking>, now?: Date): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!b.agent || !bookingAgents.some(a => a.id === b.agent)) errors.agent = "Choose who you would like to meet.";
  if (!b.dayIso) errors.dayIso = "Choose a day.";
  if (!b.time) errors.time = "Choose a time.";
  else if (b.dayIso && now && !slotsFor(b.dayIso, now).some(s => s.time === b.time)) errors.time = "That time is no longer available. Choose another.";
  if (!b.name?.trim()) errors.name = "Enter your name.";
  if (!b.email?.trim()) errors.email = "Enter your email address.";
  else if (!emailPattern.test(b.email.trim())) errors.email = "Enter a valid email address.";
  if (!b.topic || !topics.includes(b.topic)) errors.topic = "Choose what the meeting is about.";
  if ((b.note ?? "").length > noteLimit) errors.note = `Keep the note to ${noteLimit} characters or fewer.`;
  return errors;
}

/** `body` is what the mailto carries (capped to fit a link); `fullBody` is everything the visitor typed, for copy and paste. */
export type BookingDraft = Readonly<{ to: string; subject: string; body: string; fullBody: string; shortened: boolean }>;
const oneLine = (s: string | undefined) => (s ?? "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
/** Cut on code points, never UTF-16 units, so an emoji or other astral character is never split. */
const clip = (text: string, max: number) => { const chars = Array.from(text); return chars.length <= max ? text : chars.slice(0, max).join("").trimEnd() + "…"; };

const encodeMailto = (d: { to: string; subject: string; body: string }) => `mailto:${d.to}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
export const mailtoHref = (d: BookingDraft) => encodeMailto(d);

export function bookingDraft(b: Booking, clientTimeZone: string): BookingDraft {
  const agent = bookingAgents.find(a => a.id === b.agent) ?? bookingAgents[0];
  const slot: Slot = { time: b.time, startsAt: startOf(b.dayIso, b.time) };
  const local = localLabel(slot, clientTimeZone);
  const name = oneLine(b.name);
  const note = (b.note ?? "").replace(/\r\n|\r|\n/g, "\n").trim().slice(0, noteLimit);
  const subjectFor = (n: string) => `Meeting request: ${n}, ${formatDay(b.dayIso)}, ${b.time} Muscat time`;
  const build = (o: { note: string; extras: boolean; signName: string }) => [
    `Hello ${agent.name},`, "",
    "I would like to request a 30-minute meeting.", "",
    `Meeting with: ${agent.name} (${agent.role})`,
    `Requested time: ${formatDay(b.dayIso)}, ${b.time} Muscat time (GST, UTC+4)`,
    `My local time: ${local.dateLabel}, ${local.time} (${oneLine(clientTimeZone) || "unknown timezone"})`, "",
    `Name: ${name}`,
    `Email: ${oneLine(b.email)}`,
    ...(o.extras && oneLine(b.phone) ? [`Phone: ${oneLine(b.phone)}`] : []),
    ...(o.extras && oneLine(b.company) ? [`Company: ${oneLine(b.company)}`] : []),
    `Topic: ${b.topic}`,
    ...(o.note ? ["", "Note:", ...o.note.split("\n")] : []), "",
    "Please confirm this time or suggest another.", "",
    "Thank you,", o.signName,
  ].join("\r\n");

  const to = agent.email;
  const fullBody = build({ note, extras: true, signName: name });
  const fits = (d: { subject: string; body: string }) => encodeMailto({ to, ...d }).length <= mailtoLimit;
  let draft = { subject: subjectFor(name), body: fullBody };
  if (!fits(draft)) {
    // Staged, so the visitor loses as little as possible: shorten the note, then drop it, then the optional lines, then trim the name used in the subject and sign-off.
    let shown = note, signName = name, extras = true, subjectName = name;
    const next = () => ({ subject: subjectFor(subjectName), body: build({ note: shown, extras, signName }) });
    while (!fits(draft) && Array.from(shown).length > 0) {
      const keep = Math.floor(Array.from(shown).length * 0.9) - 1;
      shown = keep > 0 ? clip(shown, keep) : "";
      draft = next();
    }
    if (!fits(draft)) { extras = false; draft = next(); }
    if (!fits(draft)) { subjectName = signName = clip(name, 30); draft = next(); }
  }
  return { to, subject: draft.subject, body: draft.body, fullBody, shortened: draft.body !== fullBody };
}
