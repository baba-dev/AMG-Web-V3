"use client";
import { ArrowUpRight } from "lucide-react";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { brandingContent as content } from "@/lib/branding";
import { BrandingHero } from "./hero";
import { CaseBlock } from "./case-block";
import { IdentityDiagram } from "./identity-diagram";
import { ProcessStrip } from "./process-strip";
import "./branding.css";

/** Branding: an identity-forming hero, then reader-first sections built on archive artwork and original motion graphics. */
export function BrandingExperience() {
  const { mode } = useScrollRuntime();
  return (
    <section id={content.rootId} className="br-root" data-scroll-anchor="" data-widget-mode={mode} aria-labelledby="specialism-heading">
      <h1 id="specialism-heading" className="spec-detail__sr-only">{content.headingText}</h1>
      <BrandingHero />
      <section id="idea" className="br-idea spec-pad" aria-labelledby="idea-heading">
        <span className="spec-kicker">{content.idea.kicker}</span>
        <h2 id="idea-heading">{content.idea.title}</h2>
        <div className="br-idea__body">{content.idea.body.map(text => <p key={text}>{text}</p>)}</div>
        <IdentityDiagram nodes={content.idea.nodes} />
      </section>
      {content.cases.map((block, i) => <CaseBlock key={block.id} block={block} side={i % 2 === 0 ? "left" : "right"} />)}
      <ProcessStrip steps={content.process} />
      <section className="spec-detail__contact spec-pad br-finale" aria-labelledby="branding-finale-heading">
        <h2 id="branding-finale-heading" className="br-finale__line">{content.closingLine}</h2>
        <a href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
        <p className="br-finale__note">{content.conceptNote}</p>
      </section>
    </section>
  );
}
