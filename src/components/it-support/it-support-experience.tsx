"use client";
import { ArrowUpRight } from "lucide-react";
import { closingLine, conceptNote, heroHeadline, pillars } from "@/lib/it-support";
import { PillarArt } from "./pillar-art";
import { StaticPoster } from "./static-poster";
import "./it-support.css";

function StaticTree() {
  return (
    <>
      <header className="it-hero spec-pad">
        <span className="spec-kicker">IT SUPPORT / MUSCAT</span>
        <p className="it-hero__headline"><span>{heroHeadline[0]}</span><em>{heroHeadline[1]}</em></p>
      </header>
      <StaticPoster />
      <ol className="it-pillars spec-pad">
        {pillars.map(pillar => (
          <li key={pillar.id} className="it-pillar-row" data-pillar-id={pillar.id}>
            <PillarArt id={pillar.id} />
            <div>
              <span className="it-pillar-row__kicker">{pillar.kicker} / <span data-pillar-label>{pillar.label}</span></span>
              <h2 className="it-pillar-row__hook">{pillar.hook}</h2>
              <p className="it-pillar-row__line">{pillar.line}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

function Finale() {
  return (
    <section className="spec-detail__contact spec-pad it-finale" aria-labelledby="it-finale-heading">
      <h2 id="it-finale-heading" className="it-finale__line">{closingLine}</h2>
      <a href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
      <p className="it-finale__note">{conceptNote}</p>
    </section>
  );
}

/** IT Support: pinned WebGL Control Room in fly mode, a calm static layout everywhere else. */
export function ItSupportExperience() {
  return (
    <section id="it-support" className="it-support" data-scroll-anchor="" data-widget-mode="static" aria-labelledby="specialism-heading">
      <h1 id="specialism-heading" className="spec-detail__sr-only">IT Support</h1>
      <StaticTree />
      <Finale />
    </section>
  );
}
