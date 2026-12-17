import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { itSupportSections as s } from "@/lib/it-support-sections";
import { PillarArt } from "./pillar-art";
import "./it-support-sections.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** Original review, set up, care loop: three stations and a signal travelling the line at 0.2 Hz (still under reduced motion). */
function CareLine() {
  const xs = [120, 490, 860];
  return (
    <svg className="is-diagram" viewBox="0 0 980 150" role="img" aria-label="Review, set up and care connected on one line">
      <path className="is-diagram__line" d="M120 75H860" />
      <path className="is-diagram__pulse" d="M120 75H860" pathLength="100" />
      {s.process.steps.map((step, i) => (
        <g key={step.id} transform={"translate(" + xs[i] + " 75)"}>
          <circle className="is-diagram__halo" r="26" />
          <circle className="is-diagram__dot" r="7" />
          <text className="is-diagram__label" y={-44} textAnchor="middle">{step.id.toUpperCase()}</text>
        </g>
      ))}
    </svg>
  );
}

/** IT Support: the reader-first sections below the stage. Every section has a heading; all content is visible without motion. */
export function ItSupportSections() {
  return (
    <>
      <section className="is-promise spec-pad" aria-labelledby="it-promise-heading">
        <span className="spec-kicker">{s.promise.kicker}</span>
        <h2 id="it-promise-heading">{s.promise.title}</h2>
        <div className="is-promise__body">{s.promise.body.map(text => <p key={text}>{text}</p>)}</div>
        <ul className="is-promise__outcomes">
          {s.promise.outcomes.map(o => <li key={o.id}><strong>{o.name}</strong><span>{o.line}</span></li>)}
        </ul>
      </section>

      <section className="is-offers spec-pad" aria-labelledby="it-offers-heading">
        <span className="spec-kicker">{s.offers.kicker}</span>
        <h2 id="it-offers-heading">{s.offers.title}</h2>
        <ol className="is-offers__rows">
          {s.offers.items.map((item, i) => (
            <li key={item.id}>
              <div className="is-offers__art"><PillarArt id={item.id} /></div>
              <div className="is-offers__head">
                <span className="is-meta">{pad(i + 1)} / {pad(s.offers.items.length)}</span>
                <h3>{item.name}</h3>
                <p className="is-offers__outcome">{item.outcome}</p>
              </div>
              <ul className="is-offers__covers">{item.covers.map(text => <li key={text}>{text}</li>)}</ul>
            </li>
          ))}
        </ol>
        <p className="is-meta is-offers__note">{s.offers.note}</p>
      </section>

      <section className="is-process spec-pad" aria-labelledby="it-process-heading">
        <span className="spec-kicker">{s.process.kicker}</span>
        <h2 id="it-process-heading">{s.process.title}</h2>
        <CareLine />
        <ol className="is-process__steps">
          {s.process.steps.map((step, i) => (
            <li key={step.id}><span className="is-meta">{pad(i + 1)} / {pad(s.process.steps.length)}</span><h3>{step.name}</h3><p>{step.line}</p></li>
          ))}
        </ol>
      </section>

      <section className="is-fit spec-pad" aria-labelledby="it-fit-heading">
        <span className="spec-kicker">{s.fit.kicker}</span>
        <h2 id="it-fit-heading">{s.fit.title}</h2>
        <ul className="is-fit__prompts">{s.fit.prompts.map(text => <li key={text}>{text}</li>)}</ul>
      </section>

      <section className="is-proof spec-pad" aria-labelledby="it-proof-heading">
        <div className="is-proof__copy">
          <span className="spec-kicker">{s.proof.kicker}</span>
          <h2 id="it-proof-heading">{s.proof.title}</h2>
          {s.proof.body.map(text => <p key={text}>{text}</p>)}
          <Link href={s.proof.link.href} className="is-link">{s.proof.link.label} <ArrowUpRight size={22} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="is-brief spec-pad" aria-labelledby="it-brief-heading">
        <span className="spec-kicker">{s.brief.kicker}</span>
        <h2 id="it-brief-heading">{s.brief.title}</h2>
        <ul className="is-brief__prompts">{s.brief.prompts.map(text => <li key={text}>{text}</li>)}</ul>
        <div className="is-brief__actions">
          <Link href={s.brief.primary.href} className="is-link">{s.brief.primary.label} <ArrowUpRight size={22} aria-hidden="true" /></Link>
          <Link href={s.brief.secondary.href} className="is-link">{s.brief.secondary.label} <ArrowUpRight size={22} aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}
