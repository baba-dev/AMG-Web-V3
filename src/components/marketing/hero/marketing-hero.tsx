"use client";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { marketingContent } from "@/lib/marketing-hero";
import { MarketingArt, MarketingPoster } from "./static-art";

const SignalEchoScene = createSceneLoader(() => import("./signal-echo-scene"));

/** Marketing's opening: a pinned WebGL "Signal Echo" in fly mode, a calm static layout everywhere else. */
export function MarketingHero() {
  return <PillarExperience content={marketingContent} Poster={MarketingPoster} Art={MarketingArt} Scene={SignalEchoScene} finale={false} debugPrimary={false} scrollAnchor={false} />;
}
