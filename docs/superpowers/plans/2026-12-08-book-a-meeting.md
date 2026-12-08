# Book a Meeting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static `/book` page with a five-step, motion-led flow and live booking pass that drafts a meeting-request email to Mehmoud or Imaad through a swappable sender.

**Architecture:** Pure logic in `src/lib/booking.ts` (Muscat-time slots, validation, draft, mailto) and `src/lib/booking-send.ts` (sender interface, mailto sender), tested by a Node data check with a fake clock. A client `BookingExperience` holds a step state machine; steps and the pass card are small components; GSAP adds motion on top of a fully working static-state UI. No WebGL, no dependencies.

**Tech Stack:** Next.js 16 static export, React 19, TypeScript, GSAP (already installed), Playwright QA (`page.clock`).

**Spec:** `docs/superpowers/specs/2026-12-08-book-a-meeting-design.md`

## Global Constraints
- Agents exactly: Mehmoud `mehmoud@aiwamediagroup.com` Sales Executive (default); Imaad `imaad@aiwamediagroup.com` Project Manager. No bios, portraits (initials only) or response-time claims.
- Hours: Sunday to Thursday, 09:00 to 17:00 Muscat time (UTC+4, no DST), 30-minute slots, last start 16:30, next 5 working days, 60-minute lead time on today.
- Copy never says "booked" or "confirmed"; it says request / draft ready. No `.ics`, holidays, conflict checks, WebGL, server code or new dependencies.
- Personal details are never persisted. Only agent, day and time may use `sessionStorage` (try/catch).
- Typography: AGENTS.md and DESIGN_SYSTEM.md roles only (`--type-*`, `--aiwa-paper*` tokens); Anton display, Space Grotesk body/UI, Geist Mono numerals; no local type scale. Both themes, 320px to wide, no horizontal overflow, visible focus, 44px targets, reduced motion shows the resting state with instant swaps.
- Pure data checks must be listed in `.github/workflows/verify-static-export.yml` (`scripts/ci-guards-check.mjs` enforces it). Never weaken a check.

## Review Focus
- Today after 16:30 Muscat time, or Friday/Saturday: the list starts on the next working day with exactly 5 days; never an empty step.
- Client in a timezone whose date differs from Muscat's: labels show the Muscat date and the client's own date and time without off-by-one days.
- Name or note containing CR/LF or `%0A` style text must not add mail headers or break the mailto.
- A long note near the 500 cap plus long name must keep the mailto under 2,000 characters.
- Changing agent, day or time after reaching Review must update the pass and draft and never leave a stale or past slot selected (slot disappears when day changes or time passes).

---

### Task 1: Booking logic, draft and sender

**Files:**
- Create: `src/lib/booking.ts`, `src/lib/booking-send.ts`, `scripts/booking-data-check.mjs`
- Modify: `.github/workflows/verify-static-export.yml` (add `node scripts/booking-data-check.mjs` after the downloads/testimonials checks)

**Interfaces:**
- Produces:
  - `type AgentId = "mehmoud" | "imaad"`; `bookingAgents: readonly { id; name; role; email; initials; isDefault?: true }[]` (Mehmoud first, `isDefault`).
  - `bookingHours = { days: [0,1,2,3,4], open: "09:00", close: "17:00", slotMinutes: 30, leadMinutes: 60, horizon: 5, utcOffsetMinutes: 240 } as const`.
  - `type Slot = { time: "HH:MM"; startsAt: number /* epoch ms */ }`; `type BookingDay = { iso: "YYYY-MM-DD"; weekday: string; day: number; month: string; relative?: "Today" | "Tomorrow" }`.
  - `nextWorkingDays(now: Date): BookingDay[]` (exactly 5; today first only if it still has a slot); `slotsFor(dayIso: string, now: Date): Slot[]`.
  - `localLabel(slot: Slot, timeZone: string): { time: string; dateLabel: string; sameAsMuscat: boolean }`.
  - `type Booking = { agent: AgentId; dayIso: string; time: string; name: string; email: string; topic: Topic; company?: string; phone?: string; note?: string }`; `topics: readonly Topic[]` ("Project", "Marketing", "IT and software", "Events", "Something else"); `validateBooking(b: Partial<Booking>): Record<string, string>` (field → message; empty = valid).
  - `bookingDraft(b: Booking, clientTimeZone: string): { to: string; subject: string; body: string }`; `mailtoHref(d): string`.
  - `booking-send.ts`: `type BookingDraft`, `interface BookingSender { send(draft: BookingDraft): Promise<{ ok: boolean; mode: "mailto" | "sent" }> }`, `mailtoSender: BookingSender` (sets `window.location.href`), `bookingSender: BookingSender = mailtoSender`.

- [ ] **Step 1: Write the failing data check** `scripts/booking-data-check.mjs` (same loader pattern as `scripts/downloads-data-check.mjs`). Assertions, with fixed `new Date("...Z")` clocks: agents exact; Mehmoud default; Sunday 2026-12-06 10:00 Muscat gives days Sun 6 to Thu 10 with `relative: "Today"`; Thursday 2026-12-10 16:45 Muscat (after last slot minus lead) starts Sun 13; Friday and Saturday never appear; always 5 days; slots on today exclude anything before now+60 min; a full day has 16 slots 09:00..16:30 and `startsAt` is correct for UTC+4; `localLabel` for `America/Los_Angeles` and `Asia/Kolkata` gives the right time and date label (a late-evening case crossing midnight), `sameAsMuscat` true for `Asia/Muscat`; `validateBooking` flags missing name, bad email, missing topic/agent/day/time, note over 500; `bookingDraft` subject is `Meeting request: <Name>, <Weekday D Mon>, <HH:MM> Muscat time`, `to` is the agent address, body contains every field, a Muscat line and a client-timezone line, a confirm-request closing line, and never the words "booked" or "confirmed"; CR/LF removed from name/company/subject (header-injection case `"Ann\r\nBcc: x@y.z"`); `mailtoHref` starts `mailto:<to>?subject=`, encodes body with `%0D%0A`, and stays under 2,000 characters for a 500-character note plus 80-character name and company.
- [ ] **Step 2: Run** `node scripts/booking-data-check.mjs`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `src/lib/booking.ts` and `src/lib/booking-send.ts` to the interfaces above. Do all date math with fixed `utcOffsetMinutes` arithmetic (no host-timezone dependence); use `Intl.DateTimeFormat` with `timeZone` only in `localLabel`.
- [ ] **Step 4: Run** the check again. Expected: PASS. Run `node scripts/ci-guards-check.mjs` after adding the workflow line. Expected: `CI_GUARDS_PASS`.
- [ ] **Step 5: Commit** `feat(book): booking logic, draft and sender`.

### Task 2: Route, shell, Agent/Day/Time steps and pass (static, no motion)

**Files:**
- Create: `src/app/book/page.tsx`, `src/components/booking/booking-experience.tsx`, `agent-step.tsx`, `day-step.tsx`, `time-step.tsx`, `booking-pass.tsx`, `progress-rail.tsx`, `booking.css`, `scripts/booking-qa.cjs`
- Modify: `.github/workflows/verify-static-export.yml` (add `book` to the route loop)

**Interfaces:**
- Consumes: Task 1 exports.
- Produces: `BookingExperience` (client; state `{ step: 1..5, direction: 1 | -1, agent, dayIso?, time?, details }`), step components with props `{ value, onChange, onNext }`, `BookingPass({ booking, clientTimeZone })`, `ProgressRail({ step, completed, onGo })`; the flow root has `id="booking"` and `data-step`; each step heading has `tabIndex={-1}` and `data-step-heading`.

- [ ] **Step 1: Write the failing QA** `scripts/booking-qa.cjs` section 1 (same helpers and `AIWA_TEST_URL` pattern as `scripts/downloads-qa.cjs`, use `context.clock` / `page.clock.install({ time })` to fix "now"): page has one h1 "LET'S TALK."; step 1 shows two agent radios, Mehmoud checked; Next goes to step 2 and focus lands on the step heading; step 2 shows exactly 5 day chips for a fixed Sunday 10:00 Muscat clock and today is "Today"; Friday/Saturday clock starts on Sunday; step 3 shows 16 slots on a future day and the Muscat note; arrow keys move slot selection in the grid; the pass shows the chosen agent, date and time; progress rail jumps back to a completed step; at 320/390/820/1440 and both themes there is no horizontal overflow and no page errors; `aria-live` text reads "Step N of 5".
- [ ] **Step 2: Run** `node scripts/booking-qa.cjs`. Expected: FAIL (404 page).
- [ ] **Step 3: Implement** the route, shell and steps. Days are computed in an effect from `new Date()` (skeleton until mounted); agent step is a radio group; day chips radio group; slot grid is a roving-tabindex radio grid with 2D arrow keys; selecting a different day clears a time that is not valid for it; `sessionStorage` holds only `{agent, dayIso, time}`. Style with `--aiwa-paper*` and canonical type tokens; desktop two columns (steps left, sticky pass right), mobile compact sticky pass bar. Intro kicker "BOOK A MEETING", h1 `LET'S TALK.`, one lead line (no claims). Metadata title "Book a Meeting | Aiwa Media Group", canonical `/book/`.
- [ ] **Step 4: Build and run** `npm run build && node scripts/work-static-preview.cjs &` then `node scripts/booking-qa.cjs`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(book): route, steps one to three and booking pass`.

### Task 3: Details and Review steps

**Files:**
- Create: `src/components/booking/details-step.tsx`, `review-step.tsx`
- Modify: `booking-experience.tsx`, `booking-pass.tsx`, `booking.css`, `scripts/booking-qa.cjs` (section 2)

**Interfaces:**
- Consumes: `validateBooking`, `bookingDraft`, `mailtoHref`, `bookingSender`, `topics`.
- Produces: `DetailsStep({ value, errors, onChange, onNext })`, `ReviewStep({ booking, clientTimeZone, onEdit(step), onSent })`.

- [ ] **Step 1: Write the failing QA** section 2: advancing with an empty form shows an error summary (focused) and per-field errors linked by `aria-describedby`; invalid email blocked; topic chips are a radio group; note counter stops at 500; with valid details, step 5 shows a mail window with To (agent address), Subject, body; edit links return to the right step and the pass and draft update; changing the day after Review clears an invalid time and blocks Next until re-picked; "Copy draft" writes the body to the clipboard and shows "Copied"; "Open in mail app" calls the sender (stub `window.location` navigation via `page.route`/`context.on("page")` or by spying `mailtoSender`) with exact `mailto:` href equal to `mailtoHref`; success text reads "Draft ready" and never "booked"/"confirmed"; the Review Focus note-with-CRLF case yields no extra header in the href.
- [ ] **Step 2: Run** the QA. Expected: FAIL.
- [ ] **Step 3: Implement** both steps. Fields: name*, email*, topic*, company, phone, note (counter, max 500) with visible labels and `autocomplete` (`name`, `email`, `organization`, `tel`). Review draft uses the Task 1 builders with `Intl.DateTimeFormat().resolvedOptions().timeZone`; copy button uses `navigator.clipboard` with a text-selection fallback; sending goes only through `bookingSender`. Honest note: nothing is sent until they press send in their mail app.
- [ ] **Step 4: Rebuild and run** the QA. Expected: PASS.
- [ ] **Step 5: Commit** `feat(book): details, review and draft actions`.

### Task 4: Motion polish

**Files:**
- Create: `src/components/booking/use-step-motion.ts`, `use-pass-motion.ts`
- Modify: `booking-experience.tsx`, `booking-pass.tsx`, `progress-rail.tsx`, `booking.css`, `scripts/booking-qa.cjs` (section 3)

**Interfaces:**
- Produces: `useStepMotion(root, step, direction, active)` (dynamic `import("gsap")`; directional slide and fade of the incoming step, stagger of `[data-stagger]` children, then clears inline styles); `usePassMotion(passRef, booking, active)` (stamp-in on newly set fields, time roll, perforation sweep on agent change, pointer tilt only on `(pointer: fine)`); rail line draw via CSS custom property driven by `step`.

- [ ] **Step 1: Write the failing QA** section 3: with `reducedMotion: "reduce"` step changes are instant, no inline transforms remain, no tilt; with motion allowed, after a step change settles (wait for `data-motion="idle"` on the root) no element keeps an inline `transform`/`opacity` below 1; content is visible and clickable immediately after a step change (no waiting on animation); GSAP chunk failure (route-abort `/_next/static/chunks/*gsap*` or dynamic import failure) leaves a fully usable flow; no animation runs while the tab is hidden beyond one frame; flashing rates stay at most 3 Hz (no repeating effect faster than 3 Hz; document the constants in `booking.css` or the hook).
- [ ] **Step 2: Run** the QA. Expected: FAIL.
- [ ] **Step 3: Implement** the hooks and wire them. Durations 0.35 to 0.6 s, `power2.out`; `data-motion` toggles `running`/`idle`; everything has a visible resting state without JS or GSAP; `will-change` only during runs; tilt max 6 degrees, eased back on leave; no looping animations.
- [ ] **Step 4: Rebuild and run** the full booking QA. Expected: PASS. Look at screenshots in both themes at 1440 and 390 (rail, pass, slot grid, mail window) and fix anything cramped or low-contrast.
- [ ] **Step 5: Commit** `feat(book): motion polish`.

### Task 5: Integrations, privacy, CI and docs

**Files:**
- Modify: `src/lib/site-navigation.ts` ("Book a Meeting" href to `/book`), `src/lib/footer-navigation.ts` ("Book a Meeting" in Get Started), `src/app/contact/page.tsx` (visible secondary link to `/book`), `src/app/privacy/page.tsx` (booking note), `scripts/homepage-finale-smoke.cjs` (footer link expectations if it lists them), `scripts/all-pages-theme-qa.cjs` (add the `book` page with surfaces `.bk-intro`, `.bk-panel`), `scripts/ci-browser.cjs` (register `booking-qa.cjs` with scope: `src/app/book`, `src/components/booking`, `src/lib/booking*`, `scripts/booking`, navigation libs, contact page), `docs/current-direction.md`.
- Create: none.

**Interfaces:** Consumes the route `/book`; produces no new exports.

- [ ] **Step 1: Write failing assertions**: extend `booking-qa.cjs` section 4 (menu item and footer link target `/book`; contact page link present) and update `homepage-finale-smoke.cjs` expectations. Run them. Expected: FAIL.
- [ ] **Step 2: Implement** the integrations. The privacy note says the booking flow collects nothing on the server and only opens the visitor's own mail app (to be updated when sending ships). Docs: new "Book a Meeting" section in `docs/current-direction.md` (route, hours, agents, sender adapter swap point, what is out of scope, open items: copy approval, holidays, `.ics`, real sending).
- [ ] **Step 3: Rebuild**, then run `node scripts/booking-data-check.mjs`, `node scripts/ci-guards-check.mjs`, `node scripts/booking-qa.cjs`, `node scripts/all-pages-theme-qa.cjs`, `node scripts/homepage-finale-smoke.cjs`, `node scripts/aiwa-route-transition-qa.cjs`, `node scripts/contact-page-qa.cjs`, and `npx tsc --noEmit` plus `npx eslint` on the new files. Expected: all pass.
- [ ] **Step 4: Commit** `feat(book): integrations, privacy note, CI and docs`.
- [ ] **Step 5: Push, open a draft PR** with scope, decisions, tests, evidence, gaps (no real phone, no real mail-client check), subscribe to its activity.
