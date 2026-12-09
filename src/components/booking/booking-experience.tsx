"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { bookingAgents, nextWorkingDays, slotsFor, validateBooking, type AgentId, type Topic } from "@/lib/booking";
import { AgentStep } from "./agent-step";
import { DayStep } from "./day-step";
import { TimeStep } from "./time-step";
import { DetailsStep } from "./details-step";
import { ReviewStep } from "./review-step";
import { BookingPass } from "./booking-pass";
import { ProgressRail, stepLabels } from "./progress-rail";
import { useStepMotion } from "./use-step-motion";
import { usePassMotion } from "./use-pass-motion";
import { IntroFieldLoader } from "./intro-field-loader";

export type BookingState = {
  agent: AgentId; dayIso?: string; time?: string;
  name: string; email: string; topic?: Topic; company: string; phone: string; note: string;
};

const headings = ["Who would you like to meet?", "Which day suits you?", "What time works?", "Tell us about you", "Review your request"] as const;
const storeKey = "aiwa-booking-v1";
const initial: BookingState = { agent: bookingAgents.find((a) => a.isDefault)!.id, name: "", email: "", company: "", phone: "", note: "" };

// The static build must never bake in a date or timezone: both come from the browser through external-store subscriptions
// (null on the server and during hydration, real values afterwards). The clock ticks every 10 seconds, so it never lags real time by more than that.
const TICK = 10_000;
const subscribeClock = (notify: () => void) => { const id = setInterval(notify, TICK); return () => clearInterval(id); };
const clockNow = () => Math.floor(Date.now() / TICK);
const noSubscribe = () => () => {};
const browserZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Muscat"; } catch { return "Asia/Muscat"; } };
const subscribeReduced = (notify: () => void) => { const mq = window.matchMedia("(prefers-reduced-motion: no-preference)"); mq.addEventListener("change", notify); return () => mq.removeEventListener("change", notify); };
const motionAllowed = () => window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

export function BookingExperience() {
  const tick = useSyncExternalStore(subscribeClock, clockNow, () => null);
  const tz = useSyncExternalStore(noSubscribe, browserZone, () => "Asia/Muscat");
  const motionOK = useSyncExternalStore(subscribeReduced, motionAllowed, () => false);
  const now = useMemo(() => (tick === null ? null : new Date(tick * TICK)), [tick]);

  const [stepRaw, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [state, setState] = useState<BookingState>(initial);
  const [restored, setRestored] = useState(false);
  const [passOpen, setPassOpen] = useState(false);
  const [notice, setNotice] = useState<"day" | "time" | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const passRef = useRef<HTMLElement>(null);
  const moved = useRef(false);

  const days = useMemo(() => (now ? nextWorkingDays(now) : null), [now]);

  // Restore the last choices once (client only): the clock exists now, so a saved day or time can be checked against it.
  if (now && !restored) {
    setRestored(true);
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey) ?? "null") as { agent?: AgentId; dayIso?: string; time?: string } | null;
      if (saved) setState((s) => ({ ...s, agent: bookingAgents.some((a) => a.id === saved.agent) ? saved.agent! : s.agent, dayIso: saved.dayIso, time: saved.time }));
    } catch { /* storage unavailable */ }
  }

  // What is actually selectable right now: a day or time that has dropped out of the offer (time moved on) simply reads as unset,
  // and the step falls back to the one that needs it, so a stale choice can never reach the draft.
  const dayIso = state.dayIso && days?.some((d) => d.iso === state.dayIso) ? state.dayIso : undefined;
  const slots = useMemo(() => (now && dayIso ? slotsFor(dayIso, now) : []), [now, dayIso]);
  const time = dayIso && state.time && slots.some((s) => s.time === state.time) ? state.time : undefined;
  const view: BookingState = useMemo(() => ({ ...state, dayIso, time }), [state, dayIso, time]);
  const step = !now ? stepRaw : !dayIso && stepRaw >= 3 ? 2 : !time && stepRaw >= 4 ? 3 : stepRaw;
  // A choice that lapsed while the visitor was further along: step back for real (not just on screen, or the next pick would
  // jump them forward again) and say why. The notice clears as soon as they choose again.
  if (now && stepRaw !== step) { setStep(step); setNotice(step === 2 ? "day" : "time"); }
  if (notice && ((notice === "day" && dayIso) || (notice === "time" && time))) setNotice(null);

  // Only the choices that cannot identify anyone are kept for a refresh.
  useEffect(() => {
    if (!now) return;
    try { sessionStorage.setItem(storeKey, JSON.stringify({ agent: view.agent, dayIso: view.dayIso, time: view.time })); } catch { /* ignore */ }
  }, [now, view.agent, view.dayIso, view.time]);

  // Move focus to the new step's heading (never on first paint) and keep the rail and heading in view under the fixed header.
  useEffect(() => {
    if (!moved.current) { moved.current = true; return; }
    headingRef.current?.focus({ preventScroll: true });
    const panel = document.querySelector<HTMLElement>("#booking .bk-panel");
    if (panel && panel.getBoundingClientRect().top < 90) {
      panel.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [step]);

  const go = useCallback((n: number) => { setDirection(n > step ? 1 : -1); setStep(n); }, [step]);
  const set = useCallback(<K extends keyof BookingState>(k: K, v: BookingState[K]) => {
    setState((s) => ({ ...s, [k]: v }));
    setErrors((e) => { if (!e[k]) return e; const rest = { ...e }; delete rest[k]; return rest; });
  }, []);
  const onDay = (iso: string) => setState((s) => ({ ...s, dayIso: iso, time: now && s.time && slotsFor(iso, now).some((x) => x.time === s.time) ? s.time : undefined }));

  // The real clock says a choice is gone before the 10-second tick noticed: clear it so Time shows nothing stale selected.
  const lapse = (kind: "day" | "time") => {
    setState((s) => ({ ...s, time: undefined, ...(kind === "day" ? { dayIso: undefined } : {}) }));
    setNotice(kind);
    go(kind === "day" ? 2 : 3);
  };
  const canNext = step === 1 ? true : step === 2 ? !!dayIso : step === 3 ? !!time : true;
  const advance = () => {
    if (!canNext || step >= 5) return;
    if (step === 4) {
      const found = validateBooking(view, now ?? undefined);
      if (found.dayIso) { lapse("day"); return; }
      if (found.time) { lapse("time"); return; }
      const mine = Object.fromEntries(Object.entries(found).filter(([k]) => ["name", "email", "topic", "note"].includes(k)));
      if (Object.keys(mine).length) { setErrors(mine); setTimeout(() => summaryRef.current?.focus(), 0); return; }
      setErrors({});
    }
    go(step + 1);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    const advancing = t instanceof HTMLInputElement && (t.type === "radio" || (step === 4 && ["text", "email", "tel"].includes(t.type)));
    if (e.key === "Enter" && advancing && step <= 4) { e.preventDefault(); advance(); }
  };

  const slot = slots.find((s) => s.time === time);
  useStepMotion(rootRef, step, direction, motionOK);
  usePassMotion(passRef, { agent: view.agent, day: dayIso, time, guest: view.name.trim() ? view.name.trim() + "|" + (view.topic ?? "") : view.topic }, motionOK);
  const live = `Step ${step} of ${stepLabels.length}: ${stepLabels[step - 1]}`;

  return (
    <section id="booking" ref={rootRef} className="bk" data-step={step} data-direction={direction} data-ready={now ? "true" : "false"} data-motion="idle" aria-labelledby="bk-title">
      <header className="bk-intro">
        <p className="bk-kicker">BOOK A MEETING</p>
        <h1 id="bk-title"><span>LET&apos;S</span><span>TALK.</span></h1>
        <p className="bk-lead">Choose a representative and request a time. Our team must confirm your appointment.</p>
        <IntroFieldLoader />
      </header>
      <div className="bk-layout">
        <div className="bk-panel" onKeyDown={onKeyDown} onFocusCapture={() => setPassOpen(false)}>
          <ProgressRail step={step} onGo={go} />
          <p className="bk-live bk-sr" role="status" aria-live="polite">{live}</p>
          <div className="bk-stage" key={step}>
            <h2 id={"bk-h-" + step} className="bk-step-title" tabIndex={-1} ref={headingRef} data-step-heading>
              <span className="bk-step-n" aria-hidden="true">{String(step).padStart(2, "0")}</span>{headings[step - 1]}
            </h2>
            {notice && step <= 3 && <p className="bk-notice" role="status">{notice === "day" ? "That day is no longer available. Choose another day." : "That time is no longer available. Choose another."}</p>}
            {step === 1 && <AgentStep agent={view.agent} onAgent={(id) => set("agent", id)} />}
            {step === 2 && <DayStep days={days} dayIso={dayIso} onDay={onDay} />}
            {step === 3 && dayIso && <TimeStep slots={slots} dayIso={dayIso} time={time} tz={tz} onTime={(t) => set("time", t)} />}
            {step === 4 && <DetailsStep value={view} errors={errors} summaryRef={summaryRef} onChange={set} />}
            {step === 5 && slot && <ReviewStep state={view} tz={tz} startsAt={slot.startsAt} onEdit={go} onStale={() => lapse("time")} />}
          </div>
          <div className="bk-nav">
            {step > 1 && <button type="button" className="bk-btn" data-bk-back onClick={() => go(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> BACK</button>}
            {step < 5 && <button type="button" className="bk-btn bk-btn--solid" data-bk-next disabled={!canNext} onClick={advance}>{step === 4 ? "REVIEW" : "CONTINUE"} <ArrowRight size={18} aria-hidden="true" /></button>}
          </div>
        </div>
        <BookingPass passRef={passRef} agent={view.agent} dayIso={dayIso} time={time} tz={tz} slotStartsAt={slot?.startsAt} name={view.name.trim() || undefined} topic={view.topic} expanded={passOpen} onToggle={() => setPassOpen((o) => !o)} />
      </div>
    </section>
  );
}
