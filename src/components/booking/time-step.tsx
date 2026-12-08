import type { KeyboardEvent } from "react";
import { formatDay, localLabel, type Slot } from "@/lib/booking";

export function TimeStep({ slots, dayIso, time, tz, onTime }: { slots: readonly Slot[]; dayIso: string; time?: string; tz: string; onTime: (t: string) => void }) {
  const labels = slots.map((s) => localLabel(s, tz));
  const differs = labels.some((l) => !l.sameAsMuscat);
  // Up and Down move a row in the grid; Left and Right use the native radio behaviour (previous and next slot).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const inputs = Array.from(e.currentTarget.querySelectorAll<HTMLInputElement>("input[name='bk-time']"));
    const at = inputs.indexOf(document.activeElement as HTMLInputElement);
    if (at < 0) return;
    const cols = getComputedStyle(e.currentTarget).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
    const to = at + (e.key === "ArrowDown" ? cols : -cols);
    e.preventDefault();
    const target = inputs[Math.min(inputs.length - 1, Math.max(0, to))];
    target.focus();
    target.click();
  };
  return (
    <fieldset className="bk-fieldset" aria-labelledby="bk-h-3">
      <legend className="bk-sr">What time works?</legend>
      <p className="bk-zone">Times are in Muscat time (GST, UTC+4){differs ? <>. Your timezone: <b>{tz}</b></> : null}.</p>
      {slots.length === 0
        ? <p className="bk-empty" role="status">No times are left on this day. Choose another day.</p>
        : <div className="bk-slots" data-stagger onKeyDown={onKeyDown}>
          {slots.map((s, i) => (
            <label key={s.time} className="bk-slot" data-stagger-item>
              <input type="radio" name="bk-time" value={s.time} checked={time === s.time} onChange={() => onTime(s.time)} />
              <span className="bk-slot__time">{s.time}</span>
              {!labels[i].sameAsMuscat && <span className="bk-slot__local">{labels[i].time}{labels[i].dateLabel !== formatDay(dayIso) ? " · " + labels[i].dateLabel : ""} your time</span>}
            </label>
          ))}
        </div>}
      <p className="bk-hint">30-minute meeting. The team confirms by email.</p>
    </fieldset>
  );
}
