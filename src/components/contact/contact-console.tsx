"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { aiwaWhatsAppHref, salesEmail, salesEmailHref, websiteEnquiryMailto } from "@/lib/aiwa-presence";
import { bookingDraft, localLabel, mailtoHref, nextWorkingDays, slotsFor, type BookingDay } from "@/lib/booking";
import { officeIdentity } from "@/lib/organization-schema";
import {
  bookingAgents, budgetChoices, buildPayload, channelById, channels, chargeOf, composeMessage, emptyValues, MESSAGE_MAX, replyChoices,
  serviceChoices, timelineChoices, topics, validateConsole, type ChannelId, type ConsoleValues, type ReplyId,
} from "@/lib/contact-console";
import { enquiryEmailHref, enquiryInterests, enquiryProjectName } from "@/lib/work/enquiry";
import { emitEnquiryIntent } from "@/components/work-enquiry-link";
import { ContactProjectContext, useProjectEnquiry } from "@/components/contact-project-context";
import { createBus, type SceneBus } from "./console-scene";
import { useMailSubmission } from "./use-mail-submission";
import "./contact-console.css";

const ConsoleScene = dynamic(() => import("./console-scene").catch(() => ({ default: () => null })), { ssr: false });

const chapters = [
  { id: "cs-1", n: "01", title: "FREQUENCY" },
  { id: "cs-2", n: "02", title: "SIGNAL" },
  { id: "cs-3", n: "03", title: "YOU" },
  { id: "cs-4", n: "04", title: "TRANSMIT" },
] as const;

const officeMapQuery = encodeURIComponent(officeIdentity.streetAddress + ", Muscat, Oman");
const directionsHref = "https://www.google.com/maps/dir/?api=1&destination=" + officeMapQuery;
const now = () => performance.now() / 1000;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const serviceLabel = (id: string) => serviceChoices.find(s => s.id === id)?.label ?? id;
const subjects: Record<ChannelId, string> = {
  project: "New project enquiry for Aiwa", meeting: "Meeting request for Aiwa", question: "Hello Aiwa",
  collab: "Creative collaboration with Aiwa", careers: "Careers at Aiwa", product: "Product enquiry for Aiwa",
};

/** Client-only clock: working days and the visitor's zone must never be baked into the static export. Refreshes each minute. */
const emptyClock = { days: [] as BookingDay[], tz: "UTC", stamp: 0 };
let clockCache = emptyClock;
const clockSnapshot = () => {
  const stamp = Math.floor(Date.now() / 60000);
  if (clockCache.stamp !== stamp) {
    let tz = "UTC";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { /* keep UTC */ }
    clockCache = { days: nextWorkingDays(new Date()), tz, stamp };
  }
  return clockCache;
};
const clockServer = () => emptyClock;
const clockSubscribe = (notify: () => void) => { const t = window.setInterval(notify, 60000); return () => window.clearInterval(t); };

function Field({ id, label, optional, error, children, className }: { id: string; label: string; optional?: boolean; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={"cs-field" + (className ? " " + className : "")} data-invalid={error ? "true" : undefined}>
      <label htmlFor={id}>{label}{optional && <span className="cs-opt"> / optional</span>}</label>
      {children}
      {error && <p className="cs-error" id={id + "-error"} role="alert">{error}</p>}
    </div>
  );
}

export function ContactConsole() {
  const uid = useId().replace(/:/g, "");
  const context = useProjectEnquiry();
  const [values, setValues] = useState<ConsoleValues>(() => emptyValues());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attempted, setAttempted] = useState(false);
  const { days, tz } = useSyncExternalStore(clockSubscribe, clockSnapshot, clockServer);
  const [appliedContext, setAppliedContext] = useState("");
  const [active, setActive] = useState(0);
  const [scene, setScene] = useState<"idle" | "ready" | "failed">("idle");
  const [copied, setCopied] = useState(false);
  const [localStatus, setLocalStatus] = useState("");
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const bus = useRef<SceneBus>(createBus());
  const isMeeting = values.channel === "meeting";
  const channel = channelById(values.channel);
  const mail = useMailSubmission(isMeeting ? "booking" : "enquiry");
  const { available, container, token, status, busy, done, submit: send } = mail;

  const wake = useCallback(() => stage.current?.dispatchEvent(new Event("cs:wake")), []);

  // A reference from a Work/Technology/Case-study CTA preselects the project channel; only the public reference is carried.
  // Derived values are read straight from the URL context; the one-off channel/service preselection is applied during render.
  const contextKey = context ? [context.origin, context.project, context.interest].join("|") : "";
  const reference = enquiryProjectName(context) ?? "";
  const interestLabel = enquiryInterests.find(i => i.id === context?.interest)?.label ?? "";
  if (contextKey !== appliedContext) {
    setAppliedContext(contextKey);
    if (context) {
      const interest = enquiryInterests.find(i => i.id === context.interest);
      setValues(v => ({ ...v, channel: "project", services: interest && !v.services.includes(interest.id) ? [...v.services, interest.id] : v.services }));
    }
  }
  const all = useMemo<ConsoleValues>(() => ({ ...values, reference, interest: interestLabel }), [values, reference, interestLabel]);

  // Signal strength follows how much of the form is ready to send.
  const charge = useMemo(() => chargeOf(all), [all]);
  useEffect(() => { bus.current.charge = charge; wake(); }, [charge, wake]);

  const slots = useMemo(() => (values.dayIso ? slotsFor(values.dayIso, new Date()) : []), [values.dayIso]);

  // Scroll-driven: progress through the form drives the field's rotation and the rail; chapters take focus as they cross the middle.
  useEffect(() => {
    const el = section.current, form = formRef.current;
    if (!el || !form) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const r = form.getBoundingClientRect();
      const p = clamp01((window.innerHeight * 0.5 - r.top) / Math.max(r.height, 1));
      el.style.setProperty("--cs-p", p.toFixed(4));
      bus.current.scroll = p;
      wake();
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    el.dataset.csMotion = reduce.matches ? "reduced" : "ready";
    const onReduce = () => { el.dataset.csMotion = reduce.matches ? "reduced" : "ready"; };
    reduce.addEventListener("change", onReduce);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const nodes = Array.from(form.querySelectorAll<HTMLElement>("[data-cs-chapter]"));
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const i = nodes.indexOf(entry.target as HTMLElement);
        if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.in = "true"; setActive(i); }
      }
    }, { rootMargin: "-38% 0px -38% 0px" });
    const seen = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { (entry.target as HTMLElement).dataset.seen = "true"; seen.unobserve(entry.target); }
    }, { threshold: 0.12 });
    nodes.forEach(n => { io.observe(n); seen.observe(n); });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      reduce.removeEventListener("change", onReduce);
      io.disconnect(); seen.disconnect(); delete el.dataset.csMotion;
    };
  }, [wake]);

  // The field's personality follows the selected channel, whoever changed it (a card, or a project reference in the URL).
  const channelMode = channel.mode;
  useEffect(() => {
    const b = bus.current;
    if (b.mode !== channelMode) { b.prev = b.mode; b.mode = channelMode; b.modeAt = now(); }
    wake();
  }, [channelMode, wake]);

  const pickChannel = (id: ChannelId) => {
    const b = bus.current;
    b.pulseAt = now(); b.pulseX = 0.5; b.pulseY = 0.5;
    setValues(v => ({ ...v, channel: id }));
    setErrors({}); setLocalStatus("");
    wake();
  };
  const kick = () => { bus.current.kickAt = now(); wake(); };
  const set = <K extends keyof ConsoleValues>(key: K, value: ConsoleValues[K]) => {
    setValues(v => ({ ...v, [key]: value }));
    if (errors[key as string]) setErrors(e => { const c = { ...e }; delete c[key as string]; return c; });
  };
  const toggleService = (id: string) => set("services", values.services.includes(id) ? values.services.filter(s => s !== id) : [...values.services, id]);
  const spot = (e: ReactPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
    e.currentTarget.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
  };

  // The send flood plays when the server confirms receipt.
  useEffect(() => { if (done) { bus.current.sendAt = now(); wake(); } }, [done, wake]);

  const pristine = !values.message.trim() && !values.name.trim() && !values.email.trim();
  const draftHref = useMemo(() => {
    const agent = bookingAgents.find(a => a.id === values.agent) ?? bookingAgents[0];
    if (isMeeting) {
      const ready = values.dayIso && values.time && values.topic && values.name.trim() && values.email.trim();
      if (!values.topic || !ready) return "mailto:" + agent.email + "?subject=" + encodeURIComponent(subjects.meeting);
      return mailtoHref(bookingDraft({ agent: values.agent, dayIso: values.dayIso, time: values.time, name: values.name, email: values.email, topic: values.topic, company: values.company, phone: values.phone, note: values.message }, tz));
    }
    if (pristine && values.channel === "project") return enquiryEmailHref(context);
    const body = composeMessage(all, serviceLabel) + (values.name.trim() || values.email.trim() ? "\n\n" + [values.name.trim(), values.email.trim()].filter(Boolean).join(" / ") : "");
    return websiteEnquiryMailto + "&subject=" + encodeURIComponent(subjects[values.channel]) + (pristine ? "" : "&body=" + encodeURIComponent(body));
  }, [all, values, isMeeting, tz, pristine, context]);

  const plainText = useMemo(() => {
    const lines = [composeMessage(all, serviceLabel), "", values.name.trim(), values.email.trim()];
    if (isMeeting) lines.unshift("Meeting request: " + values.dayIso + " " + values.time + " Muscat time / " + values.topic);
    return lines.filter((l, i) => l || i < 2).join("\n").trim();
  }, [all, values, isMeeting]);

  async function copy() {
    try { await navigator.clipboard.writeText(plainText); setCopied(true); setLocalStatus("Message copied. Paste it into WhatsApp or any app."); window.setTimeout(() => setCopied(false), 2400); }
    catch { setLocalStatus("Copying isn't available here. Select the manifest text instead."); }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    const found = validateConsole(all);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setLocalStatus("Almost there. Check the highlighted field" + (Object.keys(found).length > 1 ? "s" : "") + ".");
      const target = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      target?.focus({ preventScroll: false });
      return;
    }
    if (!available) { setLocalStatus("Online sending isn't switched on right now. Use the email draft, WhatsApp or the number below."); return; }
    setLocalStatus("");
    await send(buildPayload(all, serviceLabel));
  }

  const errorProps = (k: string) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${uid}-${k}-error` : undefined, "data-field": k });
  const needsPhone = !isMeeting && (replyChoices.find(r => r.id === values.reply)?.needsPhone ?? false);
  const pct = Math.round(charge * 100);
  const doneChapter = [true, isMeeting ? !!(values.dayIso && values.time && values.topic) : values.message.trim().length >= 10, !!(values.name.trim() && /.+@.+\..{2,}/.test(values.email)), done];
  const dayObj = days.find(d => d.iso === values.dayIso);
  const slotObj = slots.find(s => s.time === values.time);
  const agent = bookingAgents.find(a => a.id === values.agent) ?? bookingAgents[0];
  const reply = replyChoices.find(r => r.id === values.reply) ?? replyChoices[0];

  const manifest: [string, string][] = [
    ["CHANNEL", channel.label],
    ...(isMeeting
      ? ([["WITH", agent.name + " / " + agent.role], ["WHEN", dayObj && slotObj ? `${dayObj.weekday} ${dayObj.day} ${dayObj.month}, ${slotObj.time} Muscat (UTC+4)` : "Not chosen yet"], ["TOPIC", values.topic || "Not chosen yet"]] as [string, string][])
      : ([...(reference ? [["REFERENCE", reference] as [string, string]] : []), ["REPLY BY", reply.label + (needsPhone && values.phone.trim() ? " / " + values.phone.trim() : "")]] as [string, string][])),
    ["FROM", values.name.trim() ? values.name.trim() + (values.email.trim() ? " / " + values.email.trim() : "") : "Not added yet"],
  ];

  return (
    <section ref={section} id="enquiries" className="contact-console" data-contact-console data-scene={scene} data-channel={values.channel} data-done={done ? "true" : undefined}
      aria-labelledby="console-title" style={{ "--cs-charge": charge.toFixed(3) } as CSSProperties}>
      <header className="cs-head contact-pad">
        <p className="cs-eyebrow"><span>01 / TRANSMIT</span><span>ONE FORM / EVERY WAY IN</span></p>
        <h2 id="console-title"><span>ONE FORM.</span> <em>EVERY WAY IN.</em></h2>
        <p className="cs-lede">Pick a frequency, tell us the rest, and it reaches the right person in Muscat. Project, meeting, question, collaboration, career or product. Same form, same team.</p>
      </header>

      <div className="cs-layout contact-pad">
        <aside className="cs-stage" ref={stage} data-cs-stage aria-label="Signal field and progress">
          <div className="cs-stage__art" aria-hidden="true">
            <div className="cs-stage__fallback" />
            {scene !== "failed" && <ConsoleScene bus={bus} onReady={() => setScene("ready")} onFail={() => setScene("failed")} />}
          </div>
          <div className="cs-hud">
            <div className="cs-hud__top" aria-hidden="true"><span>SIGNAL / {channel.short}</span><span>23.588° N / 58.383° E</span></div>
            <div className="cs-hud__word" aria-hidden="true" key={values.channel}><strong>{channel.short}</strong><span>{channel.hook}</span></div>
            <div className="cs-hud__meter" aria-hidden="true">
              <div className="cs-hud__bar">{Array.from({ length: 24 }, (_, i) => <i key={i} data-on={charge * 24 > i ? "true" : undefined} style={{ "--i": i } as CSSProperties} />)}</div>
              <span>{done ? "TRANSMITTED" : `SIGNAL STRENGTH ${String(pct).padStart(3, "0")}%`}</span>
            </div>
            <ol className="cs-rail" aria-label="Form progress">
              {chapters.map((c, i) => (
                <li key={c.id} data-active={active === i ? "true" : undefined} data-done={doneChapter[i] && i < 3 && (i === 0 || i <= active || i === 3) ? "true" : undefined}>
                  <a href={"#" + c.id} aria-current={active === i ? "step" : undefined}><span>{c.n}</span>{c.title}</a>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <form ref={formRef} className="cs-form" noValidate onSubmit={onSubmit} onInput={kick} aria-label="Contact Aiwa">
          <ContactProjectContext />

          <fieldset id="cs-1" className="cs-chapter" data-cs-chapter data-chapter="1" data-current={active === 0 ? "true" : undefined} aria-labelledby="cs-1-title">
            <legend><span className="cs-chapter__n">01</span><span id="cs-1-title" className="cs-chapter__t">HOW SHOULD WE <em>TALK?</em></span></legend>
            <div className="cs-channels" role="radiogroup" aria-label="Choose how you want to reach Aiwa">
              {channels.map((c, i) => (
                <label key={c.id} className="cs-channel" data-selected={values.channel === c.id ? "true" : undefined} style={{ "--i": i } as CSSProperties} onPointerMove={spot}>
                  <input type="radio" name="channel" value={c.id} checked={values.channel === c.id} onChange={() => pickChannel(c.id)} data-channel={c.id} />
                  <span className="cs-channel__n">{String(i + 1).padStart(2, "0")}</span>
                  <strong>{c.label}</strong>
                  <span className="cs-channel__hook">{c.hook}</span>
                  <ArrowUpRight size={20} strokeWidth={1.6} aria-hidden="true" className="cs-channel__go" />
                </label>
              ))}
            </div>
          </fieldset>

          <section id="cs-2" className="cs-chapter" data-cs-chapter data-chapter="2" data-current={active === 1 ? "true" : undefined} aria-labelledby="cs-2-title">
            <h3 className="cs-chapter__h"><span className="cs-chapter__n">02</span><span id="cs-2-title" className="cs-chapter__t">{isMeeting ? <>PICK THE <em>MOMENT.</em></> : <>THE <em>{values.channel === "careers" ? "STORY." : "BRIEF."}</em></>}</span></h3>
            {isMeeting ? (
              <div className="cs-body" key="meeting">
                <fieldset className="cs-group">
                  <legend>Who would you like to meet?</legend>
                  <div className="cs-chips cs-chips--people">
                    {bookingAgents.map(a => (
                      <label key={a.id} className="cs-chip cs-chip--person" data-selected={values.agent === a.id ? "true" : undefined}>
                        <input type="radio" name="agent" checked={values.agent === a.id} onChange={() => set("agent", a.id)} />
                        <span className="cs-chip__mark" aria-hidden="true">{a.initials}</span><span><strong>{a.name}</strong><em>{a.role}</em></span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="cs-group">
                  <legend>Which day? <span className="cs-opt">Sunday to Thursday, Muscat time</span></legend>
                  <div className="cs-chips cs-days" {...errorProps("dayIso")} tabIndex={-1}>
                    {days.length === 0 && <p className="cs-muted">Loading the next working days…</p>}
                    {days.map(d => (
                      <label key={d.iso} className="cs-chip cs-chip--day" data-selected={values.dayIso === d.iso ? "true" : undefined}>
                        <input type="radio" name="day" checked={values.dayIso === d.iso} onChange={() => setValues(v => ({ ...v, dayIso: d.iso, time: "" }))} />
                        <span>{d.relative ?? d.weekday}</span><strong>{d.day}</strong><span>{d.month}</span>
                      </label>
                    ))}
                  </div>
                  {errors.dayIso && <p className="cs-error" id={uid + "-dayIso-error"} role="alert">{errors.dayIso}</p>}
                </fieldset>
                <fieldset className="cs-group" disabled={!values.dayIso}>
                  <legend>What time? <span className="cs-opt">{values.dayIso ? `Shown in Muscat (UTC+4)${tz !== "Asia/Muscat" ? " and your time" : ""}` : "Choose a day first"}</span></legend>
                  <div className="cs-slots" {...errorProps("time")} tabIndex={-1}>
                    {slots.map((s, i) => {
                      const l = localLabel(s, tz);
                      return (
                        <label key={s.time} className="cs-slot" data-hour={s.time.endsWith(":00") ? "true" : undefined} data-selected={values.time === s.time ? "true" : undefined} style={{ "--i": i } as CSSProperties}>
                          <input type="radio" name="time" checked={values.time === s.time} onChange={() => set("time", s.time)} />
                          <strong>{s.time}</strong>{!l.sameAsMuscat && <em>{l.time} yours</em>}
                        </label>
                      );
                    })}
                    {values.dayIso && slots.length === 0 && <p className="cs-muted">No slots left that day. Choose another.</p>}
                  </div>
                  {errors.time && <p className="cs-error" id={uid + "-time-error"} role="alert">{errors.time}</p>}
                </fieldset>
                <fieldset className="cs-group">
                  <legend>What is it about?</legend>
                  <div className="cs-chips" {...errorProps("topic")} tabIndex={-1}>
                    {topics.map(t => (
                      <label key={t} className="cs-chip" data-selected={values.topic === t ? "true" : undefined}>
                        <input type="radio" name="topic" checked={values.topic === t} onChange={() => set("topic", t)} /><span>{t}</span>
                      </label>
                    ))}
                  </div>
                  {errors.topic && <p className="cs-error" id={uid + "-topic-error"} role="alert">{errors.topic}</p>}
                </fieldset>
                <p className="cs-note">Want the full ticket-style booking experience? <Link className="cs-booklink" href="/contact/book">Open the booking page <ArrowRight size={16} aria-hidden="true" /></Link></p>
                <Field id={uid + "-message"} label="A note for the meeting" optional error={errors.message}>
                  <textarea id={uid + "-message"} rows={3} maxLength={500} value={values.message} onChange={e => set("message", e.target.value)} placeholder="Anything we should read before we meet." {...errorProps("message")} />
                </Field>
              </div>
            ) : (
              <div className="cs-body" key={values.channel}>
                <Field id={uid + "-message"} label={channel.briefTitle} error={errors.message} className="cs-field--brief">
                  <textarea id={uid + "-message"} rows={7} maxLength={MESSAGE_MAX} value={values.message} onChange={e => set("message", e.target.value)} placeholder={channel.briefPlaceholder} required {...errorProps("message")} />
                  <span className="cs-count" aria-hidden="true">{values.message.length} / {MESSAGE_MAX}</span>
                </Field>
                {values.channel === "project" && (
                  <>
                    <fieldset className="cs-group">
                      <legend>What does it touch? <span className="cs-opt">Choose any</span></legend>
                      <div className="cs-chips">
                        {serviceChoices.map(s => (
                          <label key={s.id} className="cs-chip" data-selected={values.services.includes(s.id) ? "true" : undefined}>
                            <input type="checkbox" checked={values.services.includes(s.id)} onChange={() => toggleService(s.id)} /><span>{s.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="cs-group">
                      <legend>Rough budget <span className="cs-opt">optional</span></legend>
                      <div className="cs-chips">
                        {budgetChoices.map(b => (
                          <label key={b} className="cs-chip" data-selected={values.budget === b ? "true" : undefined}>
                            <input type="radio" name="budget" checked={values.budget === b} onChange={() => set("budget", b)} /><span>{b}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="cs-group">
                      <legend>When do you need it? <span className="cs-opt">optional</span></legend>
                      <div className="cs-chips">
                        {timelineChoices.map(t => (
                          <label key={t} className="cs-chip" data-selected={values.timeline === t ? "true" : undefined}>
                            <input type="radio" name="timeline" checked={values.timeline === t} onChange={() => set("timeline", t)} /><span>{t}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </>
                )}
              </div>
            )}
          </section>

          <section id="cs-3" className="cs-chapter" data-cs-chapter data-chapter="3" data-current={active === 2 ? "true" : undefined} aria-labelledby="cs-3-title">
            <h3 className="cs-chapter__h"><span className="cs-chapter__n">03</span><span id="cs-3-title" className="cs-chapter__t">WHO&apos;S <em>THERE?</em></span></h3>
            <div className="cs-body cs-body--grid">
              <Field id={uid + "-name"} label="Your name" error={errors.name}>
                <input id={uid + "-name"} value={values.name} onChange={e => set("name", e.target.value)} autoComplete="name" required maxLength={100} {...errorProps("name")} />
              </Field>
              <Field id={uid + "-email"} label="Email" error={errors.email}>
                <input id={uid + "-email"} type="email" inputMode="email" value={values.email} onChange={e => set("email", e.target.value)} autoComplete="email" required maxLength={254} {...errorProps("email")} />
              </Field>
              <Field id={uid + "-company"} label="Company" optional>
                <input id={uid + "-company"} value={values.company} onChange={e => set("company", e.target.value)} autoComplete="organization" maxLength={100} />
              </Field>
              {isMeeting ? (
                <Field id={uid + "-phone"} label="Phone" optional>
                  <input id={uid + "-phone"} type="tel" inputMode="tel" value={values.phone} onChange={e => set("phone", e.target.value)} autoComplete="tel" maxLength={40} />
                </Field>
              ) : (
                <fieldset className="cs-group cs-reply">
                  <legend>How should we reply?</legend>
                  <div className="cs-chips">
                    {replyChoices.map(r => (
                      <label key={r.id} className="cs-chip" data-selected={values.reply === r.id ? "true" : undefined}>
                        <input type="radio" name="reply" checked={values.reply === r.id} onChange={() => set("reply", r.id as ReplyId)} /><span>{r.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {needsPhone && (
                <Field id={uid + "-phone"} label={values.reply === "whatsapp" ? "WhatsApp number" : "Phone number"} error={errors.phone} className="cs-field--wide cs-field--reveal">
                  <input id={uid + "-phone"} type="tel" inputMode="tel" value={values.phone} onChange={e => set("phone", e.target.value)} autoComplete="tel" placeholder="+968 …" maxLength={40} {...errorProps("phone")} />
                </Field>
              )}
            </div>
          </section>

          <section id="cs-4" className="cs-chapter" data-cs-chapter data-chapter="4" data-current={active === 3 ? "true" : undefined} aria-labelledby="cs-4-title">
            <h3 className="cs-chapter__h"><span className="cs-chapter__n">04</span><span id="cs-4-title" className="cs-chapter__t">SEND IT <em>OUT.</em></span></h3>
            <div className="cs-body">
              <dl className="cs-manifest" aria-label="Summary of your message">
                {manifest.map(([k, v], i) => (<div key={k} style={{ "--i": i } as CSSProperties}><dt>{k}</dt><dd>{v}</dd></div>))}
              </dl>
              <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              {!done && (
                <>
                  <p className="cs-privacy">We use your details to respond to your request and protect the submission from abuse. Do not include passwords or sensitive personal information. <a href="/legal/privacy">Privacy policy</a>.</p>
                  <div ref={container} className="cs-turnstile" />
                  <div className="cs-actions">
                    {available ? (
                      <button type="submit" className="cs-send" disabled={busy || !token} data-busy={busy ? "true" : undefined}>
                        <span>{busy ? "TRANSMITTING…" : token ? "TRANSMIT" : "VERIFYING…"}</span><ArrowRight size={24} strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    ) : (
                      <a className="cs-send contact-console__mailto" href={draftHref} onClick={() => emitEnquiryIntent("email_intent", context, "contact-console")}>
                        <span>OPEN EMAIL DRAFT</span><ArrowRight size={24} strokeWidth={1.6} aria-hidden="true" />
                      </a>
                    )}
                    {available && <a className="cs-alt contact-console__mailto" href={draftHref} onClick={() => emitEnquiryIntent("email_intent", context, "contact-console")}>Email draft</a>}
                    <a className="cs-alt" href={aiwaWhatsAppHref} target="_blank" rel="noopener noreferrer" onClick={() => emitEnquiryIntent("whatsapp_intent", context, "contact-console")}>WhatsApp <ArrowUpRight size={16} aria-hidden="true" /></a>
                    <button type="button" className="cs-alt" onClick={copy}>{copied ? <>Copied <Check size={16} aria-hidden="true" /></> : "Copy message"}</button>
                  </div>
                  {!available && <p className="cs-note">Online sending isn&apos;t active in this view, so your message opens in your own email app. Nothing is sent until you press send there.</p>}
                </>
              )}
              <p className="cs-status" role="status" aria-live="polite" data-tone={done ? "ok" : attempted && localStatus ? "warn" : undefined}>{status || localStatus}</p>
            </div>
          </section>
        </form>
      </div>

      <nav className="cs-lines contact-pad" aria-label="Direct lines to Aiwa">
        <span className="cs-lines__label">PREFER A DIRECT LINE?</span>
        <ul>
          <li><a href={"tel:" + officeIdentity.telephone}><span>CALL</span>{officeIdentity.displayPhone}<ArrowUpRight size={18} aria-hidden="true" /></a></li>
          <li><a href={"mailto:" + officeIdentity.infoEmail}><span>EMAIL</span>{officeIdentity.infoEmail}<ArrowUpRight size={18} aria-hidden="true" /></a></li>
          <li><a href={salesEmailHref}><span>SALES</span>{salesEmail}<ArrowUpRight size={18} aria-hidden="true" /></a></li>
          <li><a href={aiwaWhatsAppHref} target="_blank" rel="noopener noreferrer" aria-label="Chat with Aiwa on WhatsApp (opens in a new tab)"><span>CHAT</span>WhatsApp<ArrowUpRight size={18} aria-hidden="true" /></a></li>
          <li><a href={directionsHref} target="_blank" rel="noopener noreferrer"><span>VISIT</span>3711 Way, Muscat<ArrowUpRight size={18} aria-hidden="true" /></a></li>
        </ul>
      </nav>
    </section>
  );
}
