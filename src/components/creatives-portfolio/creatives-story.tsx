"use client";
import { useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { creativesPortfolio as content } from "@/lib/creatives-portfolio";
import { Chapter } from "./chapter";
import { MotionControl } from "./motion-control";
import { Rail } from "./rail";
import { useStoryMotion } from "./use-story-motion";
import "./creatives-portfolio.css";

/** "A day at the studio": hero, six craft chapters and a finale, in the studio's own voice. */
export function CreativesStory() {
  const [first, second] = content.heroHeadline;
  const root = useRef<HTMLDivElement>(null);
  useStoryMotion(root);
  return (
    <div id={content.rootId} ref={root} className="cp-root" data-story="" data-motion="running">
      <section className="cp-hero cp-gutter" aria-labelledby="cp-title">
        <p className="cp-meta cp-hero__top"><span><Link href="/portfolio">PORTFOLIO</Link> / CREATIVES</span><span>MUSCAT / OMAN</span></p>
        <h1 id="cp-title" className="cp-poster"><span>{first}</span> <em>{second}</em></h1>
        <div className="cp-hero__aside">
          <p>{content.intro}</p>
          <Link href="#chapter-design" className="cp-link">Follow the story <ArrowDown size={20} aria-hidden="true" /></Link>
          <MotionControl targetId={content.rootId} />
        </div>
      </section>
      <div className="cp-story cp-gutter">
        <Rail />
        {content.chapters.map((chapter, i) => <Chapter key={chapter.id} chapter={chapter} index={i} />)}
      </div>
      <section className="spec-detail__contact spec-pad cp-finale cp-gutter" aria-labelledby="cp-finale-heading">
        <h2 id="cp-finale-heading" className="cp-finale__line">{content.finale.line}</h2>
        <div className="cp-finale__links">
          {content.finale.links.map(link => <Link key={link.href} href={link.href} className="cp-link">{link.label} <ArrowUpRight size={20} aria-hidden="true" /></Link>)}
        </div>
        <a className="cp-cta" href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
        <p className="cp-meta cp-finale__note">{content.conceptNote}</p>
      </section>
    </div>
  );
}
