import type { DigitalAdvertisingContent } from "@/lib/digital-advertising";
import { MotionControl } from "./motion-control";
import { Title } from "./title";

const panels = [
  // Aim: the ring tightens on a point.
  <><circle cx="60" cy="60" r="40" className="ip-ink da-loop__ring" /><circle cx="60" cy="60" r="16" className="ip-ink" /><circle cx="60" cy="60" r="5" className="ip-fill da-loop__dot" /><path d="M60 8v14M60 98v14M8 60h14M98 60h14" className="ip-ink" /></>,
  // Place: frames slide into their slots.
  <><rect x="14" y="20" width="56" height="34" rx="4" className="ip-ink" /><rect x="14" y="66" width="30" height="34" rx="4" className="ip-ink" /><rect x="76" y="46" width="30" height="54" rx="4" className="ip-soft da-loop__frame" /><rect x="54" y="66" width="16" height="34" rx="4" className="ip-ink" /></>,
  // Learn: bars climb, settle and the marker steps up.
  <><path d="M14 104h92" className="ip-ink" /><rect x="22" y="70" width="14" height="34" className="ip-soft da-loop__bar da-loop__bar--1" /><rect x="46" y="54" width="14" height="50" className="ip-soft da-loop__bar da-loop__bar--2" /><rect x="70" y="36" width="14" height="68" className="ip-soft da-loop__bar da-loop__bar--3" /><circle cx="77" cy="26" r="6" className="ip-fill da-loop__dot" /></>,
];

/** Aim, place, learn as an ordered list: a huge outlined numeral, a looping motion graphic and one shared pause control. */
export function ProcessStrip({ process }: { process: DigitalAdvertisingContent["process"] }) {
  return (
    <section id="process" className="da-process spec-pad" aria-labelledby="process-heading">
      <span className="da-kicker">{process.kicker}</span>
      <div className="da-process__head">
        <Title id="process-heading" parts={process.title} />
        <MotionControl targetId="process-loops" />
      </div>
      <ol className="da-process__list" id="process-loops">
        {process.steps.map((step, i) => (
          <li key={step.id} className="da-process__step" data-step={step.id} data-reveal="" data-reveal-delay={i * 0.12}>
            <span className="da-process__numeral" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={"ip da-loop da-loop--" + (i + 1)}>{panels[i]}</svg>
            <span className="da-process__kicker">{step.kicker}</span>
            <h3>{step.name}</h3>
            <p>{step.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
