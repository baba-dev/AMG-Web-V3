import { useState } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { bookingAgents, bookingDraft, formatDay, localLabel, validateBooking, type Booking } from "@/lib/booking";
import { useMailSubmission } from "../contact/use-mail-submission";
import { bookingSender } from "@/lib/booking-send";
import type { BookingState } from "./booking-experience";

export function ReviewStep({ state, tz, startsAt, onEdit, onStale }: { state: BookingState; tz: string; startsAt: number; onEdit: (n: number) => void; onStale: () => void }) {
  const [status, setStatus] = useState<"idle" | "copied" | "sent" | "copyfail">("idle");
  const online=useMailSubmission("booking");
  const agent = bookingAgents.find((a) => a.id === state.agent)!;
  const booking = state as Booking;
  const draft = bookingDraft(booking, tz);
  const local = localLabel({ time: booking.time, startsAt }, tz);
  const shown = draft.body.replace(/\r\n/g, "\n");
  const full = `To: ${draft.to}\nSubject: ${draft.subject}\n\n${draft.fullBody.replace(/\r\n/g, "\n")}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(full); setStatus("copied"); }
    catch {
      const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const area = document.createElement("textarea"); area.value = full; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { /* report blocked clipboard below */ }
      finally { area.remove(); focused?.focus({ preventScroll: true }); }
      setStatus(ok ? "copied" : "copyfail");
    }
  };
  const sendOnline = () => {
    if (validateBooking(booking, new Date()).time) { onStale(); return; }
    void online.submit({ ...booking, kind: "booking", tz });
  };
  const send = async () => {
    if (validateBooking(booking, new Date()).time) { onStale(); return; }
    if ((await bookingSender.send(draft)).ok) setStatus("sent");
  };

  const rows: [string, string, number][] = [
    ["Meeting with", `${agent.name}, ${agent.role}`, 1],
    ["When", `${formatDay(booking.dayIso)}, ${booking.time} Muscat time${local.sameAsMuscat ? "" : ` (${local.dateLabel}, ${local.time} your time)`}`, 2],
    ["You", [booking.name, booking.email, booking.topic].filter(Boolean).join(" · "), 4],
  ];
  return (
    <div data-stagger>
      <ul className="bk-summary">
        {rows.map(([k, v, n]) => (
          <li key={k} data-stagger-item><span>{k}</span><b>{v}</b><button type="button" className="bk-edit" data-edit={n} onClick={() => onEdit(n)}>Edit<span className="bk-sr"> {k.toLowerCase()}</span></button></li>
        ))}
      </ul>
      <figure className="bk-mail" data-stagger-item aria-label="Email draft">
        <figcaption className="bk-mail__bar"><i /><i /><i /><span>New message</span></figcaption>
        <dl className="bk-mail__head">
          <div><dt>To</dt><dd data-mail-to>{draft.to}</dd></div>
          <div><dt>Subject</dt><dd data-mail-subject>{draft.subject}</dd></div>
        </dl>
        <pre className="bk-mail__body" data-mail-body>{shown}</pre>
      </figure>
      {online.available && <div data-stagger-item className="bk-consent"><p>We use your details to arrange this meeting request and protect the submission from abuse. Read our <a href="/legal/privacy">Privacy Notes</a>. Do not include sensitive personal information.</p><div ref={online.container}/></div>}
      <div className="bk-actions" data-stagger-item>
        {online.available
          ? <button type="button" className="bk-btn bk-btn--solid" data-bk-send disabled={online.busy || !online.token || online.done} onClick={sendOnline}>{online.done ? "REQUEST SENT" : online.busy ? "SENDING…" : "SEND MEETING REQUEST"} <ArrowUpRight size={18} aria-hidden="true" /></button>
          : <button type="button" className="bk-btn bk-btn--solid" data-bk-send onClick={send}>OPEN IN MAIL APP <ArrowUpRight size={18} aria-hidden="true" /></button>}
        <button type="button" className="bk-btn" data-bk-copy onClick={copy}><Copy size={18} aria-hidden="true" /> COPY DRAFT</button>
      </div>
      {!online.available && draft.shortened && <p className="bk-shortened">The draft above was shortened to fit an email link. Use Copy draft to keep everything you wrote.</p>}
      <p className="bk-status" role="status" data-status={status}>
        {status === "sent" ? "Draft ready. Send it from your mail app and the team will confirm. If nothing opened, use Copy draft."
          : status === "copied" ? "Copied. Paste it into an email to " + draft.to + "."
          : status === "copyfail" ? "Copy was blocked by your browser. Select the draft above and copy it."
          : online.available ? (online.status || `We will email this request to ${draft.to} and copy you at ${booking.email.trim()}. The team must confirm the meeting.`) : "Nothing is sent until you press send in your mail app."}
      </p>
    </div>
  );
}
