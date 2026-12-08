"use client";
import type { RefObject } from "react";
import { testimonialsContent as content } from "@/lib/testimonials";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { StaticPoster } from "./static-poster";
import { useHeroProgress } from "./use-hero-progress";

const HeroScene = createSceneLoader(() => import("./hero-scene"));

/** The Testimonials hero: the ogl scene in fly mode, an SVG poster everywhere else (and whenever the scene fails). */
export function TestimonialsHero({ heroRef, fly, onFail }: { heroRef: RefObject<HTMLElement | null>; fly: boolean; onFail: () => void }) {
  const progress = useHeroProgress(heroRef, fly);
  const text = (
    <>
      <span className="spec-kicker">{content.kicker}</span>
      <p className="tm-hero__headline"><span>{content.heroHeadline[0]}</span><em>{content.heroHeadline[1]}</em></p>
      <p className="tm-hero__lead">{content.lead}</p>
    </>
  );
  return (
    <header ref={heroRef} className={fly ? "tm-hero tm-hero--fly" : "tm-hero spec-pad"} data-scroll-anchor="">
      {fly ? (
        // Native CSS sticky, not a scroll pin: the scene stays in view while the mark spreads into the grid, then scrolls away.
        <div className="tm-hero__sticky">
          <HeroScene progress={progress} onFail={onFail} />
          <div className="tm-hero__scrim" aria-hidden="true" />
          <div className="tm-hero__text spec-pad">{text}<span className="tm-hero__cue" aria-hidden="true">SCROLL</span></div>
        </div>
      ) : (
        <>
          <div className="tm-hero__text">{text}</div>
          <StaticPoster />
        </>
      )}
    </header>
  );
}
