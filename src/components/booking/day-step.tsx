import type { BookingDay } from "@/lib/booking";

export function DayStep({ days, dayIso, onDay }: { days: readonly BookingDay[] | null; dayIso?: string; onDay: (iso: string) => void }) {
  return (
    <fieldset className="bk-fieldset" aria-labelledby="bk-h-2" aria-busy={days === null}>
      <legend className="bk-sr">Which day suits you?</legend>
      <div className="bk-days" data-stagger>
        {days === null
          ? Array.from({ length: 5 }, (_, i) => <span key={i} className="bk-day bk-day--skeleton" aria-hidden="true" />)
          : days.map((d) => (
            <label key={d.iso} className="bk-day" data-stagger-item>
              <input type="radio" name="bk-day" value={d.iso} checked={dayIso === d.iso} onChange={() => onDay(d.iso)} />
              <span className="bk-day__rel">{d.relative ?? d.weekday}</span>
              <span className="bk-day__num">{d.day}</span>
              <span className="bk-day__meta">{d.relative ? d.weekday + " " : ""}{d.month}</span>
            </label>
          ))}
      </div>
      <p className="bk-hint">Sunday to Thursday. The next five working days.</p>
    </fieldset>
  );
}
