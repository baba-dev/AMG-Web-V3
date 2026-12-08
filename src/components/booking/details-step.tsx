import type { Ref } from "react";
import { noteLimit, topics, type Topic } from "@/lib/booking";
import type { BookingState } from "./booking-experience";

export const fieldLabels: Record<string, string> = { name: "Name", email: "Email", topic: "What it is about", note: "Note" };
const fieldIds: Record<string, string> = { name: "bk-f-name", email: "bk-f-email", topic: "bk-f-topic", note: "bk-f-note" };

type Props = {
  value: BookingState; errors: Record<string, string>; summaryRef: Ref<HTMLDivElement>;
  onChange: <K extends keyof BookingState>(k: K, v: BookingState[K]) => void;
};

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div className="bk-field" data-stagger-item data-invalid={error ? "true" : undefined}>
      <label htmlFor={"bk-f-" + id}>{label}{optional && <span> (optional)</span>}</label>
      {children}
      {error && <p className="bk-error" id={"bk-e-" + id}>{error}</p>}
    </div>
  );
}

export function DetailsStep({ value, errors, summaryRef, onChange }: Props) {
  const list = Object.keys(errors).filter((k) => fieldIds[k]);
  const attrs = (id: string) => ({ id: "bk-f-" + id, "aria-invalid": errors[id] ? true : undefined, "aria-describedby": errors[id] ? "bk-e-" + id : undefined } as const);
  return (
    <div data-stagger>
      {list.length > 0 && (
        <div className="bk-errors" role="alert" tabIndex={-1} ref={summaryRef}>
          <p>Please fix {list.length === 1 ? "this" : "these " + list.length + " things"} to continue:</p>
          <ul>{list.map((k) => <li key={k}><a href={"#" + fieldIds[k]} onClick={(e) => { e.preventDefault(); document.getElementById(fieldIds[k])?.focus(); }}>{fieldLabels[k]}: {errors[k]}</a></li>)}</ul>
        </div>
      )}
      <div className="bk-fields">
        <Field id="name" label="Your name" error={errors.name}>
          <input {...attrs("name")} type="text" autoComplete="name" required aria-required="true" maxLength={80} value={value.name} onChange={(e) => onChange("name", e.target.value)} />
        </Field>
        <Field id="email" label="Email address" error={errors.email}>
          <input {...attrs("email")} type="email" autoComplete="email" inputMode="email" required aria-required="true" maxLength={120} value={value.email} onChange={(e) => onChange("email", e.target.value)} />
        </Field>
      </div>
      <fieldset className="bk-fieldset bk-field" data-stagger-item data-invalid={errors.topic ? "true" : undefined} aria-describedby={errors.topic ? "bk-e-topic" : undefined}>
        <legend>What is it about?</legend>
        <div className="bk-topics">
          {topics.map((t, i) => (
            <label key={t} className="bk-topic">
              <input id={i === 0 ? "bk-f-topic" : undefined} type="radio" name="bk-topic" value={t} checked={value.topic === t} onChange={() => onChange("topic", t as Topic)} />
              <span>{t}</span>
            </label>
          ))}
        </div>
        {errors.topic && <p className="bk-error" id="bk-e-topic">{errors.topic}</p>}
      </fieldset>
      <div className="bk-fields">
        <Field id="company" label="Company" optional>
          <input id="bk-f-company" type="text" autoComplete="organization" maxLength={80} value={value.company} onChange={(e) => onChange("company", e.target.value)} />
        </Field>
        <Field id="phone" label="Phone" optional>
          <input id="bk-f-phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} value={value.phone} onChange={(e) => onChange("phone", e.target.value)} />
        </Field>
      </div>
      <Field id="note" label="Anything we should know?" optional error={errors.note}>
        <textarea {...attrs("note")} rows={4} maxLength={noteLimit} value={value.note} onChange={(e) => onChange("note", e.target.value)} />
        <span className="bk-counter" aria-hidden="true">{value.note.length} / {noteLimit}</span>
      </Field>
    </div>
  );
}
