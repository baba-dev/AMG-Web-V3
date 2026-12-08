import type { BrandingContent } from "@/lib/branding";
import { MotionControl } from "./motion-control";

const panels = [
  <><circle cx="60" cy="60" r="34" className="ip-ink" /><circle cx="60" cy="60" r="12" className="ip-fill" /></>,
  <><path d="M16 80C40 20 80 100 104 40" pathLength="1" className="ip-ink br-loop__draw" /><circle cx="16" cy="80" r="7" className="ip-fill" /><circle cx="104" cy="40" r="7" className="ip-fill" /></>,
  <><rect x="18" y="26" width="48" height="36" rx="5" className="ip-ink" /><rect x="54" y="52" width="48" height="36" rx="5" className="ip-soft" /></>,
];

/** Three steps as an ordered list, each with a small looping motion graphic. */
export function ProcessStrip({ steps }: { steps: BrandingContent["process"] }) {
  return (
    <section id="process" className="br-process spec-pad" aria-labelledby="process-heading">
      <span className="spec-kicker">04 / THE PROCESS</span>
      <div className="br-process__head">
        <h2 id="process-heading">Understand. Connect. Adapt.</h2>
        <MotionControl targetId="process-loops" />
      </div>
      <ol className="br-process__list" id="process-loops">
        {steps.map((step, i) => (
          <li key={step.id} className="br-process__step" data-step={step.id} data-reveal="" data-reveal-delay={i * 0.12}>
            <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={"ip br-loop br-loop--" + (i + 1)}>{panels[i]}</svg>
            <span className="br-process__kicker">{step.kicker}</span>
            <h3>{step.name}</h3>
            <p>{step.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
