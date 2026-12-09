"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { campaignsPortfolio as content } from "@/lib/campaigns-portfolio";
import { HeroPoster } from "./hero-poster";
import { ProgramPanel } from "./program-panel";
import "./campaigns-portfolio.css";

/** "The Campaign Reel": hero, four programs in a reel and a finale. Complete as static markup. */
export function CampaignsStory() {
  const [first, second] = content.heroHeadline;
  return (
    <div id={content.rootId} className="cr-root" data-reel-mode="row">
      <section className="cr-hero cr-gutter" aria-labelledby="cr-title">
        <div className="cr-hero__stage" aria-hidden="true">
          <HeroPoster />
          <div className="cr-canvas-host" data-cr-canvas-host="" />
        </div>
        <p className="cr-meta cr-hero__top"><span><Link href="/portfolio">PORTFOLIO</Link> / CAMPAIGNS</span><span>MUSCAT / OMAN</span></p>
        <h1 id="cr-title" className="cr-display"><span>{first}</span> <em>{second}</em></h1>
        <div className="cr-hero__aside">
          <p>{content.heroLine}</p>
          <a className="cr-cta" href={content.bookHref}>{content.bookLabel} <ArrowUpRight size={24} aria-hidden="true" /></a>
        </div>
      </section>
      <section className="cr-reel" aria-label="Campaign programs">
        <div className="cr-viewport"><ol className="cr-track">{content.programs.map((p, i) => <ProgramPanel key={p.id} program={p} index={i} />)}</ol></div>
      </section>
      <section className="cr-finale cr-gutter" aria-labelledby="cr-finale-heading">
        <h2 id="cr-finale-heading" className="cr-finale__line">{content.finale.line}</h2>
        <p className="cr-finale__body">{content.finale.body}</p>
        <a className="cr-cta" href={content.bookHref}>{content.bookLabel} <ArrowUpRight size={24} aria-hidden="true" /></a>
        <div className="cr-finale__links">
          {content.finale.links.map(l => <Link key={l.href} href={l.href} className="cr-link">{l.label} <ArrowUpRight size={20} aria-hidden="true" /></Link>)}
        </div>
        <p className="cr-meta cr-finale__note">{content.placeholderNote}</p>
      </section>
    </div>
  );
}
