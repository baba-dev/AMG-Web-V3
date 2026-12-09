import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { eventsSections as s } from "@/lib/events-sections";
import "./events-sections.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** Original run-of-show diagram: five stations on one line, a signal travelling along it at 0.2 Hz (still under reduced motion). */
function RunOfShow() {
  const xs = [90, 290, 490, 690, 890];
  return (
    <svg className="ev-diagram" viewBox="0 0 980 190" role="img" aria-label="Run of show: idea, brand, format, production and capture connected on one line">
      <path className="ev-diagram__line" d="M90 95H890" />
      <path className="ev-diagram__pulse" d="M90 95H890" pathLength="100" />
      {s.idea.nodes.map((node, i) => (
        <g key={node.id} transform={"translate(" + xs[i] + " 95)"}>
          <circle className="ev-diagram__halo" r="26" />
          <circle className="ev-diagram__dot" r="7" />
          <text className="ev-diagram__label" y={i % 2 ? 62 : -46} textAnchor="middle">{node.label.toUpperCase()}</text>
        </g>
      ))}
    </svg>
  );
}

/** Events: the reader-first sections below the stage. Every section has a heading; all content is visible without motion. */
export function EventsSections() {
  return (
    <>
      <section className="ev-idea spec-pad" aria-labelledby="events-idea-heading">
        <span className="spec-kicker">{s.idea.kicker}</span>
        <h2 id="events-idea-heading">{s.idea.title}</h2>
        <div className="ev-idea__body">{s.idea.body.map(text => <p key={text}>{text}</p>)}</div>
        <RunOfShow />
        <ol className="ev-idea__nodes">{s.idea.nodes.map(node => <li key={node.id}><strong>{node.label}</strong><span>{node.line}</span></li>)}</ol>
      </section>

      <section className="ev-scope spec-pad" aria-labelledby="events-scope-heading">
        <span className="spec-kicker">{s.scope.kicker}</span>
        <h2 id="events-scope-heading">{s.scope.title}</h2>
        <ol className="ev-scope__rows">
          {s.scope.rows.map((row, i) => (
            <li key={row.id}><span className="ev-meta">{pad(i + 1)} / {pad(s.scope.rows.length)}</span><h3>{row.name}</h3><p>{row.line}</p></li>
          ))}
        </ol>
        <p className="ev-meta ev-scope__note">{s.scope.note}</p>
      </section>

      <section className="ev-process spec-pad" aria-labelledby="events-process-heading">
        <span className="spec-kicker">{s.process.kicker}</span>
        <h2 id="events-process-heading">{s.process.title}</h2>
        <ol className="ev-process__steps">
          {s.process.steps.map((step, i) => (
            <li key={step.id}><span className="ev-meta">{pad(i + 1)} / {pad(s.process.steps.length)}</span><h3>{step.name}</h3><p>{step.line}</p></li>
          ))}
        </ol>
      </section>

      <section className="ev-proof spec-pad" aria-labelledby="events-proof-heading">
        <div className="ev-proof__copy">
          <span className="spec-kicker">{s.proof.kicker}</span>
          <h2 id="events-proof-heading">{s.proof.title}</h2>
          {s.proof.body.map(text => <p key={text}>{text}</p>)}
          <Link href={s.proof.link.href} className="ev-link">{s.proof.link.label} <ArrowUpRight size={22} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="ev-brief spec-pad" aria-labelledby="events-brief-heading">
        <span className="spec-kicker">{s.brief.kicker}</span>
        <h2 id="events-brief-heading">{s.brief.title}</h2>
        <ul className="ev-brief__prompts">{s.brief.prompts.map(text => <li key={text}>{text}</li>)}</ul>
        <div className="ev-brief__actions">
          <Link href={s.brief.primary.href} className="ev-link">{s.brief.primary.label} <ArrowUpRight size={22} aria-hidden="true" /></Link>
          <Link href={s.brief.secondary.href} className="ev-link">{s.brief.secondary.label} <ArrowUpRight size={22} aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}
