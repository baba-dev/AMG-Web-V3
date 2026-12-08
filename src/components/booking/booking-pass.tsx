import type { Ref } from "react";
import { bookingAgents, formatDay, localLabel, type AgentId } from "@/lib/booking";

type Props = { passRef?: Ref<HTMLElement>; agent: AgentId; dayIso?: string; time?: string; tz: string; slotStartsAt?: number; name?: string; topic?: string; expanded: boolean; onToggle: () => void };

/** A deterministic decorative strip derived from the choices (no meaning, purely visual). */
function strip(seed: string) {
  let h = 2166136261;
  const bars: number[] = [];
  for (let i = 0; i < 38; i++) { h = Math.imul(h ^ (seed.charCodeAt(i % Math.max(1, seed.length)) || 7) ^ i, 16777619); bars.push(1 + ((h >>> 0) % 4)); }
  return bars;
}

export function BookingPass({ passRef, agent, dayIso, time, tz, slotStartsAt, name, topic, expanded, onToggle }: Props) {
  const a = bookingAgents.find((x) => x.id === agent)!;
  const local = slotStartsAt && time ? localLabel({ time, startsAt: slotStartsAt }, tz) : null;
  const widths = strip([agent, dayIso, time, name, topic].join("|"));
  const bars = widths.map((w, i) => ({ w, x: widths.slice(0, i).reduce((sum, v) => sum + v + 1.2, 0) }));
  const total = widths.reduce((sum, v) => sum + v + 1.2, 0);
  return (
    <aside className="bk-pass" ref={passRef} aria-hidden="true" data-expanded={expanded} data-agent={agent}>
      <button type="button" className="bk-pass__bar" tabIndex={-1} onClick={onToggle}>
        <span>{a.name}</span><span>{dayIso ? formatDay(dayIso) : "Pick a day"}</span><span>{time ?? "--:--"}</span>
        <span className="bk-pass__chev">{expanded ? "−" : "+"}</span>
      </button>
      <div className="bk-pass__card">
        <p className="bk-pass__top"><span>AIWA / MEETING PASS</span><span className="bk-pass__stamp">REQUEST</span></p>
        <div className="bk-pass__who">
          <span className="bk-pass__mono" key={agent} data-pass-field="agent">{a.initials}</span>
          <span><b>{a.name}</b><i>{a.role}</i></span>
        </div>
        <div className="bk-pass__when">
          <span className="bk-pass__date" data-pass-field="day">{dayIso ? formatDay(dayIso) : "— — —"}</span>
          <span className="bk-pass__time" data-pass-field="time">{time ?? "--:--"}</span>
        </div>
        <p className="bk-pass__zone">MUSCAT · GST UTC+4</p>
        {local && !local.sameAsMuscat && <p className="bk-pass__local">YOUR TIME · {local.dateLabel}, {local.time}</p>}
        <div className="bk-pass__perf"><span /><span /></div>
        {(name || topic) && <p className="bk-pass__guest" data-pass-field="guest">{[name, topic].filter(Boolean).join(" · ")}</p>}
        <svg className="bk-pass__strip" viewBox={`0 0 ${total.toFixed(1)} 28`} preserveAspectRatio="none" focusable="false">
          {bars.map((b, i) => <rect key={i} x={b.x} y="0" width={b.w} height="28" />)}
        </svg>
      </div>
    </aside>
  );
}
