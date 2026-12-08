"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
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

export type BookingState = {
  agent: AgentId; dayIso?: string; time?: string;
  name: string; email: string; topic?: Topic; company: string; phone: string; note: string;
};

const headings = ["Who would you like to meet?", "Which day suits you?", "What time works?", "Tell us about you", "Review your request"] as const;
const storeKey = "aiwa-booking-v1";

const initial: BookingState = { agent: bookingAgents.find((a) => a.isDefault)!.id, name: "", email: "", company: "", phone: "", note: "" };

export function BookingExperience() {
  const [now, setNow] = useState<Date | null>(null);
  const [tz, setTz] = useState("Asia/Muscat");
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [state, setState] = useState<BookingState>(initial);
  const [passOpen, setPassOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const summaryRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const passRef = useRef<HTMLElement>(null);
  const [motionOK, setMotionOK] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setMotionOK(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const days = useMemo(() => (now ? nextWorkingDays(now) : null), [now]);
  const slots = useMemo(() => (now && state.dayIso ? slotsFor(state.dayIso, now) : []), [now, state.dayIso]);

  // Mount: read the clock and timezone in the browser (the static build must never bake in dates), restore the last choices.
  useEffect(() => {
    const t = new Date();
    try { setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Muscat"); } catch { /* keep Muscat */ }
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey) ?? "null") as { agent?: AgentId; dayIso?: string; time?: string } | null;
      if (saved) {
        const okDay = saved.dayIso && nextWorkingDays(t).some((d) => d.iso === saved.dayIso) ? saved.dayIso : undefined;
        const okTime = okDay && saved.time && slotsFor(okDay, t).some((s) => s.time === saved.time) ? saved.time : undefined;
        setState((s) => ({ ...s, agent: bookingAgents.some((a) => a.id === saved.agent) ? saved.agent! : s.agent, dayIso: okDay, time: okTime }));
      }
    } catch { /* storage unavailable */ }
    setNow(t);
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Only the choices that cannot identify anyone are kept for a refresh.
  useEffect(() => {
    if (!now) return;
    try { sessionStorage.setItem(storeKey, JSON.stringify({ agent: state.agent, dayIso: state.dayIso, time: state.time })); } catch { /* ignore */ }
  }, [now, state.agent, state.dayIso, state.time]);

  // Time moves on: drop a day or slot that is no longer offered, and step back if the flow depended on it.
  useEffect(() => {
    if (!now || !days) return;
    let dayIso = state.dayIso, time = state.time;
    if (dayIso && !days.some((d) => d.iso === dayIso)) { dayIso = undefined; time = undefined; }
    if (dayIso && time && !slotsFor(dayIso, now).some((s) => s.time === time)) time = undefined;
    if (dayIso !== state.dayIso || time !== state.time) setState((s) => ({ ...s, dayIso, time }));
    if (!dayIso && step >= 3) setStep(2);
    else if (!time && step >= 4) setStep(3);
  }, [now, days, state.dayIso, state.time, step]);

  // Move focus to the new step's heading (never on first paint).
  useEffect(() => {
    if (!moved.current) { moved.current = true; return; }
    headingRef.current?.focus({ preventScroll: true });
    // Keep the progress rail and heading in view under the fixed header (and the sticky pass bar on phones).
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

  const canNext = step === 1 ? true : step === 2 ? !!state.dayIso : step === 3 ? !!state.time : true;
  const advance = () => {
    if (!canNext || step >= 5) return;
    if (step === 4) {
      const found = validateBooking(state, now ?? undefined);
      if (found.time || found.dayIso) { go(found.dayIso ? 2 : 3); return; }
      const mine = Object.fromEntries(Object.entries(found).filter(([k]) => ["name", "email", "topic", "note"].includes(k)));
      if (Object.keys(mine).length) { setErrors(mine); setTimeout(() => summaryRef.current?.focus(), 0); return; }
      setErrors({});
    }
    go(step + 1);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (e.key === "Enter" && t instanceof HTMLInputElement && t.type === "radio" && step <= 3) { e.preventDefault(); advance(); }
  };

  const slot = slots.find((s) => s.time === state.time);
  useStepMotion(rootRef, step, direction, motionOK);
  usePassMotion(passRef, { agent: state.agent, day: state.dayIso, time: state.time, guest: state.name.trim() ? state.name.trim() + "|" + (state.topic ?? "") : state.topic }, motionOK);
  const live = `Step ${step} of ${stepLabels.length}: ${stepLabels[step - 1]}`;

  return (
    <section id="booking" ref={rootRef} className="bk" data-step={step} data-direction={direction} data-ready={now ? "true" : "false"} data-motion="idle" aria-labelledby="bk-title">
      <header className="bk-intro">
        <p className="bk-kicker">BOOK A MEETING</p>
        <h1 id="bk-title"><span>LET&apos;S</span><span>TALK.</span></h1>
        <p className="bk-lead">Pick a time with the right person. We will draft the request for you to send.</p>
      </header>
      <div className="bk-layout">
        <div className="bk-panel" onKeyDown={onKeyDown}>
          <ProgressRail step={step} onGo={go} />
          <p className="bk-live bk-sr" role="status" aria-live="polite">{live}</p>
          <div className="bk-stage" key={step}>
            <h2 id={"bk-h-" + step} className="bk-step-title" tabIndex={-1} ref={headingRef} data-step-heading>
              <span className="bk-step-n" aria-hidden="true">{String(step).padStart(2, "0")}</span>{headings[step - 1]}
            </h2>
            {step === 1 && <AgentStep agent={state.agent} onAgent={(id) => set("agent", id)} />}
            {step === 2 && <DayStep days={days} dayIso={state.dayIso} onDay={onDay} />}
            {step === 3 && state.dayIso && <TimeStep slots={slots} dayIso={state.dayIso} time={state.time} tz={tz} onTime={(t) => set("time", t)} />}
            {step === 4 && <DetailsStep value={state} errors={errors} summaryRef={summaryRef} onChange={set} />}
            {step === 5 && slot && <ReviewStep state={state} tz={tz} startsAt={slot.startsAt} onEdit={go} onStale={() => go(3)} />}
          </div>
          <div className="bk-nav">
            {step > 1 && <button type="button" className="bk-btn" data-bk-back onClick={() => go(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> BACK</button>}
            {step < 5 && <button type="button" className="bk-btn bk-btn--solid" data-bk-next disabled={!canNext} onClick={advance}>{step === 4 ? "REVIEW" : "CONTINUE"} <ArrowRight size={18} aria-hidden="true" /></button>}
          </div>
        </div>
        <BookingPass passRef={passRef} agent={state.agent} dayIso={state.dayIso} time={state.time} tz={tz} slotStartsAt={slot?.startsAt} name={state.name.trim() || undefined} topic={state.topic} expanded={passOpen} onToggle={() => setPassOpen((o) => !o)} />
      </div>
    </section>
  );
}
