# Book a Meeting design

Status: design for owner approval (8 Dec 2026). Owner chose approach A ("Booking pass") and asked for maximum polish.

## Intent
A static page, `/book`, where a client requests a 30-minute meeting with an Aiwa agent over the next five working days. A motion-led, five-step flow collects the request and ends in a fully drafted email addressed to the chosen agent. The owner does not need conflict checking, and email sending will be added later (also for the contact forms). The page must be honest: it requests a time; the agent confirms.

## Goals
- Agents: **Mehmoud** (mehmoud@aiwamediagroup.com, Sales Executive, default) and **Imaad** (imaad@aiwamediagroup.com, Project Manager). Names, roles and addresses exactly as supplied; no invented bios, portraits or response-time claims.
- Availability (owner decision): Sunday to Thursday, 09:00 to 17:00 Muscat time (GST, UTC+4, no DST), 30-minute slots (last start 16:30), covering the next five working days.
- Collect: agent, day, time, name, email, topic (required); company, phone, short note (optional).
- Draft an email with all details; hand it to a pluggable sender so the later email feature replaces one adapter.
- Polish: live "booking pass" card, directional step transitions, staggered chips and slots, pass stamps and number roll, progress rail, pointer tilt on desktop, a mail-window preview of the draft. Both themes, 320px to wide desktop, reduced motion, full keyboard and screen-reader support.

## Non-goals and anti-goals
- No conflict checking, calendar sync, accounts, payments, or confirmation claims. Copy never says "booked" or "confirmed".
- No public-holiday calendar: the agent confirms the time. No WebGL, scroll hijack or hero film; the form must never depend on animation.
- No `.ics` download, WhatsApp or chat integration in this slice. No server, server action or API route (static export).
- Personal details are never persisted (no localStorage). Only agent, day and time may live in `sessionStorage`, wrapped in try/catch.

## Approaches considered
- **A. Booking pass (chosen):** stepped panel plus a live pass card. Familiar, accessible, no WebGL; polish comes from motion and typography.
- B. Orbit dial with `ogl`: most distinctive, but a radial time picker is hard to make accessible, and phones and short screens have no WebGL.
- C. One question per screen: focused and fashionable, but the most clicks and no overview until the end.

## Design
**Route and shell.** `src/app/book/page.tsx` (title "Book a Meeting", canonical `/book/`), `AiwaInnerHeader`, canonical typography roles and `aiwa-paper` tokens from `aiwa-polish.css`; global footer. Short intro: unnumbered kicker "BOOK A MEETING", Anton headline "LET'S TALK.", one lead line, then the flow. Reuse the testimonials `use-reveal` pattern for entrances (GSAP, resting state visible without it).

**Flow (client component, state machine).** Steps: 1 Agent, 2 Day, 3 Time, 4 Details, 5 Review. A progress rail (five numbered nodes, Geist Mono numerals, line draws as steps complete) lets the client go back to any completed step. Next is disabled until the step is valid; Enter advances; focus moves to the step heading on each change; an `aria-live="polite"` region announces "Step 3 of 5: Time".
- **Agent:** radio group of two large cards (name, role, address). Mehmoud preselected with a "Default" tag.
- **Day:** radio group of five chips (weekday, date, Today/Tomorrow where true). Built from Muscat "now" at runtime on the client, so the static build never shows stale dates; the server render shows a skeleton. If no slot remains today, the list starts on the next working day.
- **Time:** grid of 30-minute slots in Muscat time with the client's local time beneath each when their timezone differs, and a one-line timezone note. Roving-tabindex radio grid with 2D arrow keys. Slots less than 60 minutes from now are hidden on today (my call, a minimum lead time).
- **Details:** name, email, topic chips (Project, Marketing, IT and software, Events, Something else), company, phone, note (max 500 characters with counter). Visible labels, `autocomplete` tokens, inline errors tied with `aria-describedby`, error summary on failed advance.
- **Review:** the draft in a mail-window card (To, Subject, body), edit links back to each step, **Open in mail app** (primary) and **Copy draft**. Afterwards: "Draft ready. Send it from your mail app and the team will confirm." A short note says that nothing is sent until they press send in their mail app.

**Pass card.** Desktop: sticky ticket beside the panel; mobile: a compact sticky pass bar that expands. Shows agent monogram (initials only), date and time in Anton, Muscat plus local time, a "REQUEST" stamp, and a perforation and notched edge. Fields stamp in as they are chosen; the time rolls; a decorative SVG strip is derived from the booking. Subtle pointer tilt on fine pointers with motion allowed. Contrast holds in both themes; the pass is `aria-hidden` decoration except for a visually hidden summary that updates politely.

**Data and logic (pure, tested).**
- `src/lib/booking.ts`: `bookingAgents`, `bookingHours` {days [0..4 as Sun..Thu], open "09:00", close "17:00", slotMinutes 30, leadMinutes 60, horizon 5}, `muscatParts(date)`, `nextWorkingDays(now)`, `slotsFor(day, now)`, `toLocalLabel(slot, tz)`, `validateBooking`, `bookingDraft(booking)` returning `{ to, subject, body }`, `mailtoHref(draft)`.
- Draft rules: subject "Meeting request: <Name>, <Weekday D Mon>, <HH:MM> Muscat time"; body lists agent, date and time (Muscat and client's timezone), name, email, phone, company, topic, note, and a closing line asking the agent to confirm. CR and LF stripped from header fields (no header injection); body uses CRLF; note truncated at 500; mailto length kept under 2,000 characters.
- `src/lib/booking-send.ts`: `BookingSender` interface (`send(draft) => Promise<{ ok: boolean; mode: "mailto" | "sent" }>`) and the default `mailtoSender`. The later email feature supplies another sender; the contact forms can use the same field and step components.

**Integrations.** Menu "Start here" item "Book a Meeting" and footer "Get Started" gain `/book` (the menu item currently points to a mailto). The contact page gets a visible secondary link to `/book`. The Privacy Notes are updated: the booking flow collects nothing on the server and only opens the visitor's mail app (until sending is implemented).

**QA.** `scripts/booking-data-check.mjs` (CI pure checks, includes fake-clock cases for Muscat offset, Sunday to Thursday, Friday/Saturday exclusion, end of day, today-with-no-slots, lead time, header injection, mailto encoding). `scripts/booking-qa.cjs` (registered in `ci-browser.cjs`): full flow with a fixed browser clock, both themes at 320, 390, 820 and 1440, keyboard-only completion, reduced motion, error states, exact mailto href, copy draft, no horizontal overflow, focus management. Route loop and data check added to the workflow.

## Left to the builder
Final spacing, easing and stagger values; pass geometry; exact empty and error copy within the honesty rules above.

## Open items for the owner
Copy approval; the 60-minute lead time and fixed 30-minute length are my defaults; public holidays are not modelled; email sending and `.ics` are later slices.
