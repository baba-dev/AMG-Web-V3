"use client";
import type { RefObject } from "react";
import { digitalAdvertisingContent as content } from "@/lib/digital-advertising";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { useHeroProgress } from "@/components/branding/use-hero-progress";
import { StaticPoster } from "./static-poster";

const HeroScene = createSceneLoader(() => import("./hero-scene"));

/** The Digital Advertising hero: the ogl scene in fly mode, an SVG poster everywhere else (and whenever the scene fails). */
export function DigitalAdvertisingHero({ heroRef, fly, onFail }: { heroRef: RefObject<HTMLElement | null>; fly: boolean; onFail: () => void }) {
  const progress = useHeroProgress(heroRef, fly);
  const text = (
    <>
      <span className="spec-kicker da-rise" style={{ "--rise": 0 } as React.CSSProperties}>{content.kicker}</span>
      <p className="da-hero__headline">
        <span className="da-rise" style={{ "--rise": 1 } as React.CSSProperties}>{content.heroHeadline[0]}</span>
        <em className="da-rise" style={{ "--rise": 2 } as React.CSSProperties}>{content.heroHeadline[1]}</em>
      </p>
      <p className="da-hero__lead da-rise" style={{ "--rise": 3 } as React.CSSProperties}>{content.lead}</p>
    </>
  );
  return (
    <header ref={heroRef} className={fly ? "da-hero da-hero--fly" : "da-hero spec-pad"} data-scroll-anchor="">
      {fly ? (
        // Native CSS sticky, not a scroll pin: the scene stays in view while the audience flows into the frames, then scrolls away.
        <div className="da-hero__sticky">
          <HeroScene progress={progress} onFail={onFail} />
          <div className="da-hero__scrim" aria-hidden="true" />
          <div className="da-hero__text spec-pad">{text}<span className="da-hero__cue" aria-hidden="true">SCROLL</span></div>
        </div>
      ) : (
        <>
          <div className="da-hero__text">{text}</div>
          <StaticPoster />
        </>
      )}
    </header>
  );
}
