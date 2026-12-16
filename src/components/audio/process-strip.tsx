import type { AudioContent } from "@/lib/audio";
import { MotionControl } from "./motion-control";
import { Title } from "./title";

const panels = [
  // Brief: the ring tightens on the listener.
  <><circle cx="60" cy="60" r="40" className="ip-ink au-loop__ring" /><circle cx="60" cy="60" r="16" className="ip-ink" /><circle cx="60" cy="60" r="5" className="ip-fill au-loop__dot" /><path d="M60 8v14M60 98v14M8 60h14M98 60h14" className="ip-ink" /></>,
  // Record: the waveform bars rise and fall with the voice.
  <><path d="M12 60h96" className="ip-ink" /><rect x="18" y="44" width="8" height="32" rx="3" className="ip-soft au-loop__bar au-loop__bar--1" /><rect x="34" y="30" width="8" height="60" rx="3" className="ip-soft au-loop__bar au-loop__bar--2" /><rect x="50" y="18" width="8" height="84" rx="3" className="ip-fill au-loop__bar au-loop__bar--3" /><rect x="66" y="34" width="8" height="52" rx="3" className="ip-soft au-loop__bar au-loop__bar--2" /><rect x="82" y="46" width="8" height="28" rx="3" className="ip-soft au-loop__bar au-loop__bar--1" /></>,
  // Master: the fader settles into place.
  <><path d="M30 14v92M60 14v92M90 14v92" className="ip-ink" /><rect x="21" y="62" width="18" height="12" rx="3" className="ip-soft" /><rect x="51" y="30" width="18" height="12" rx="3" className="ip-fill au-loop__fader" /><rect x="81" y="48" width="18" height="12" rx="3" className="ip-soft" /></>,
];

/** Brief, record, master as an ordered list: a huge outlined numeral, a looping motion graphic and one shared pause control. */
export function ProcessStrip({ process }: { process: AudioContent["process"] }) {
  return (
    <section id="process" className="au-process spec-pad" aria-labelledby="process-heading">
      <span className="au-kicker">{process.kicker}</span>
      <div className="au-process__head">
        <Title id="process-heading" parts={process.title} />
        <MotionControl targetId="process-loops" />
      </div>
      <ol className="au-process__list" id="process-loops">
        {process.steps.map((step, i) => (
          <li key={step.id} className="au-process__step" data-step={step.id} data-reveal="" data-reveal-delay={i * 0.12}>
            <span className="au-process__numeral" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={"ip au-loop au-loop--" + (i + 1)}>{panels[i]}</svg>
            <span className="au-process__kicker">{step.kicker}</span>
            <h3>{step.name}</h3>
            <p>{step.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
