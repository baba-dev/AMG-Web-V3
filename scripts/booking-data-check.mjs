import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-extless-loader.mjs", import.meta.url);
const b = await import("../src/lib/booking.ts");
const { bookingSender, mailtoSender } = await import("../src/lib/booking-send.ts");

// Muscat is UTC+4, so Muscat HH:MM = UTC HH:MM + 4h.
const muscat = (iso, hm) => new Date(`${iso}T${hm}:00+04:00`);

// Agents: exact data, Mehmoud default.
assert.deepEqual(b.bookingAgents.map(a => [a.id, a.name, a.role, a.email]), [
  ["mehmoud", "Mehmoud", "Sales Executive", "mehmoud@aiwamediagroup.com"],
  ["imaad", "Imaad", "Project Manager", "imaad@aiwamediagroup.com"],
]);
assert.equal(b.bookingAgents.filter(a => a.isDefault).length, 1);
assert.equal(b.bookingAgents[0].isDefault, true);
assert.deepEqual(b.bookingHours.days, [0, 1, 2, 3, 4]);
assert.equal(b.bookingHours.horizon, 5);

// Days: Sunday 10:00 Muscat gives Sun..Thu with Today first.
let days = b.nextWorkingDays(muscat("2026-12-06", "10:00"));
assert.deepEqual(days.map(d => d.iso), ["2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"]);
assert.equal(days[0].relative, "Today");
assert.equal(days[1].relative, "Tomorrow");
assert.deepEqual([days[0].weekday, days[0].day, days[0].month], ["Sun", 6, "Dec"]);
// Thursday after the last slot minus lead time: starts the following Sunday.
days = b.nextWorkingDays(muscat("2026-12-10", "16:45"));
assert.deepEqual(days.map(d => d.iso), ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"]);
assert.equal(days[0].relative, undefined);
// Friday and Saturday never appear and there are always five days.
for (const iso of ["2026-12-11", "2026-12-12"]) {
  const ds = b.nextWorkingDays(muscat(iso, "09:00"));
  assert.equal(ds[0].iso, "2026-12-13");
}
for (let h = 0; h < 24 * 8; h += 5) {
  const now = new Date(Date.UTC(2026, 11, 5) + h * 3600e3);
  const ds = b.nextWorkingDays(now);
  assert.equal(ds.length, 5);
  assert.ok(ds.every(d => ["Sun", "Mon", "Tue", "Wed", "Thu"].includes(d.weekday)), "no Friday or Saturday");
  assert.ok(ds.every(d => b.slotsFor(d.iso, now).length > 0), "every listed day has slots");
}
// Muscat's date, not the host's: 23:30 UTC on Saturday is already Sunday 03:30 in Muscat.
assert.equal(b.nextWorkingDays(new Date("2026-12-05T23:30:00Z"))[0].iso, "2026-12-06");

// Slots.
const full = b.slotsFor("2026-12-08", muscat("2026-12-06", "10:00"));
assert.equal(full.length, 16);
assert.equal(full[0].time, "09:00");
assert.equal(full[15].time, "16:30");
assert.equal(full[0].startsAt, Date.UTC(2026, 11, 8, 5, 0));
const today = b.slotsFor("2026-12-06", muscat("2026-12-06", "10:00"));
assert.equal(today[0].time, "11:00", "60-minute lead time on today");
assert.deepEqual(b.slotsFor("2026-12-06", muscat("2026-12-06", "16:00")), []);
assert.deepEqual(b.slotsFor("2026-12-05", muscat("2026-12-06", "10:00")), [], "past day has no slots");
assert.deepEqual(b.slotsFor("2026-12-11", muscat("2026-12-06", "10:00")), [], "Friday has no slots");

// Local labels.
const slot = b.slotsFor("2026-12-08", muscat("2026-12-06", "10:00")).find(s => s.time === "16:30");
assert.deepEqual(b.localLabel(slot, "Asia/Muscat"), { time: "16:30", dateLabel: "Tue 8 Dec", sameAsMuscat: true });
assert.deepEqual(b.localLabel(slot, "Asia/Kolkata"), { time: "18:00", dateLabel: "Tue 8 Dec", sameAsMuscat: false });
assert.deepEqual(b.localLabel(slot, "America/Los_Angeles"), { time: "04:30", dateLabel: "Tue 8 Dec", sameAsMuscat: false });
const late = b.slotsFor("2026-12-08", muscat("2026-12-06", "10:00")).find(s => s.time === "09:00");
assert.equal(b.localLabel(late, "America/Los_Angeles").dateLabel, "Mon 7 Dec", "crosses midnight backwards");
assert.equal(b.localLabel(slot, "Pacific/Auckland").dateLabel, "Wed 9 Dec", "crosses midnight forwards");

// Validation.
const good = { agent: "mehmoud", dayIso: "2026-12-08", time: "10:00", name: "Ann Lee", email: "ann@example.com", topic: "Project" };
assert.deepEqual(b.validateBooking(good), {});
assert.ok(b.validateBooking({ ...good, name: " " }).name);
assert.ok(b.validateBooking({ ...good, email: "nope" }).email);
assert.ok(b.validateBooking({ ...good, email: "a@b" }).email);
assert.ok(b.validateBooking({ ...good, topic: undefined }).topic);
for (const k of ["agent", "dayIso", "time"]) assert.ok(Object.keys(b.validateBooking({ ...good, [k]: undefined })).length > 0, k + " required");
assert.ok(b.validateBooking({ ...good, note: "x".repeat(501) }).note);
assert.deepEqual(b.validateBooking({ ...good, note: "x".repeat(500) }), {});
assert.deepEqual(b.validateBooking(good, muscat("2026-12-06", "10:00")), {}, "future slot is valid");
assert.ok(b.validateBooking({ ...good, dayIso: "2026-12-06", time: "09:00" }, muscat("2026-12-06", "10:00")).time, "past slot is rejected");
assert.ok(b.validateBooking({ ...good, dayIso: "2026-12-11" }, muscat("2026-12-06", "10:00")).time, "Friday slot is rejected");

// Draft.
const full1 = { ...good, company: "Acme", phone: "+44 7000 000000", note: "Need a new site.\nBudget open." };
const d = b.bookingDraft(full1, "Asia/Kolkata");
assert.equal(d.to, "mehmoud@aiwamediagroup.com");
assert.equal(d.subject, "Meeting request: Ann Lee, Tue 8 Dec, 10:00 Muscat time");
for (const bit of ["Mehmoud", "Sales Executive", "Tue 8 Dec", "10:00", "Muscat", "11:30", "Asia/Kolkata", "Ann Lee", "ann@example.com", "+44 7000 000000", "Acme", "Project", "Need a new site.", "Budget open."]) assert.ok(d.body.includes(bit), "body has " + bit);
assert.match(d.body, /Please confirm this time or suggest another\./);
assert.ok(!/\b(booked|confirmed)\b/i.test(d.subject + d.body), "no booked/confirmed wording");
assert.ok(d.body.includes("\r\n") && !/[^\r]\n/.test(d.body), "CRLF only");
assert.equal(b.bookingDraft({ ...good, agent: "imaad" }, "Asia/Muscat").to, "imaad@aiwamediagroup.com");
// Header injection.
const inj = b.bookingDraft({ ...good, name: "Ann\r\nBcc: x@y.z", company: "Co\nBcc: q@r.s" }, "Asia/Muscat");
assert.ok(!/[\r\n]/.test(inj.subject), "subject is one line");
assert.ok(!/(^|\r\n)Bcc:/i.test(inj.body), "no header-looking line in body");
const href = b.mailtoHref(inj);
assert.ok(href.startsWith("mailto:mehmoud@aiwamediagroup.com?subject="));
assert.ok(!/%0A(?<!%0D%0A)Bcc/i.test(href.split("&body=")[0]), "subject has no newline");
assert.ok(!href.split("&body=")[0].match(/%0D|%0A/i), "subject carries no CR/LF");
assert.ok(href.includes("&body=") && href.includes("%0D%0A"));
assert.equal(decodeURIComponent(href.split("&body=")[1]), inj.body, "body round-trips");
// Length.
const worst = b.bookingDraft({ ...good, name: "n ".repeat(40).trim(), company: "c ".repeat(40).trim(), phone: "+9".repeat(15), note: "a ".repeat(250).trim() }, "America/Argentina/Buenos_Aires");
assert.ok(b.mailtoHref(worst).length <= 2000, "mailto stays under 2000 characters: " + b.mailtoHref(worst).length);
const unicode = b.bookingDraft({ ...good, note: "مرحبا ".repeat(80).slice(0, 500) }, "Asia/Muscat");
assert.ok(b.mailtoHref(unicode).length <= 2000, "unicode note stays under 2000");
assert.ok(unicode.body.includes("Note:"), "note label kept when shortened");


// Final-review fixes. A note cut for the mailto must never split an emoji (encodeURIComponent would throw).
for (const n of [100, 116, 117, 150, 200, 250]) {
  const e = b.bookingDraft({ ...good, note: "😀".repeat(n), name: "Ann Lee", company: "Acme" }, "Asia/Muscat");
  assert.ok(b.mailtoHref(e).length <= 2000, "emoji note stays under the cap: " + n);
  assert.doesNotThrow(() => decodeURIComponent(b.mailtoHref(e).split("&body=")[1]), "valid encoding: " + n);
}
for (let seed = 0; seed < 300; seed++) {
  const note = Array.from({ length: 200 + (seed % 280) }, (_, i) => ((i * 7 + seed) % 19 === 0 ? "👍" : "ع")).join("").slice(0, 500);
  assert.doesNotThrow(() => b.mailtoHref(b.bookingDraft({ ...good, note }, "Asia/Muscat")), "mixed Arabic and emoji note " + seed);
}
// The cap holds with the longest allowed everything in a script that needs six encoded characters per letter.
const arabic = "ع".repeat(80);
const longest = b.bookingDraft({ ...good, name: arabic, company: arabic, phone: "٠".repeat(30), email: "a".repeat(100) + "@example.com", note: "ع".repeat(500) }, "America/Argentina/Buenos_Aires");
assert.ok(b.mailtoHref(longest).length <= 2000, "longest Arabic booking stays under 2000: " + b.mailtoHref(longest).length);
// Nothing the visitor typed is lost from the copy-paste version, and a shortened mailto says so.
const longNote = "ع".repeat(500);
const cut = b.bookingDraft({ ...good, note: longNote }, "Asia/Muscat");
assert.equal(cut.shortened, true, "a shortened draft is flagged");
assert.ok(cut.fullBody.includes(longNote), "fullBody keeps the whole note");
assert.equal(b.bookingDraft(good, "Asia/Muscat").shortened, false);
assert.equal(b.bookingDraft(good, "Asia/Muscat").fullBody, b.bookingDraft(good, "Asia/Muscat").body);
// September: Intl spells it "Sept" in en-GB; a visitor in Muscat must still read as the same time.
const sep = b.slotsFor("2026-09-06", muscat("2026-09-04", "10:00")).find(s => s.time === "10:00");
assert.deepEqual(b.localLabel(sep, "Asia/Muscat"), { time: "10:00", dateLabel: "Sun 6 Sep", sameAsMuscat: true }, "September label matches");

// Sender seam.
assert.equal(bookingSender, mailtoSender);
let navigated = "";
globalThis.document = { createElement: () => ({ set href(v) { navigated = v; }, set rel(_) {}, click() {}, remove() {} }), body: { appendChild() {} } };
const res = await mailtoSender.send(d);
assert.deepEqual(res, { ok: true, mode: "mailto" });
assert.equal(navigated, b.mailtoHref(d));
console.log("booking data check passed");
