"use client";
import { useRef } from "react";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { useReveal } from "@/components/branding/use-reveal";
import { digitalAdvertisingContent as content, digitalAdvertisingStageContent } from "@/lib/digital-advertising";
import { DigitalAdvertisingArt, DigitalAdvertisingPoster } from "./static-art";
import { AimDiagram } from "./aim-diagram";
import { ScopeList } from "./scope-list";
import { ProcessStrip } from "./process-strip";
import { CaseBlock } from "./case-block";
import { Title } from "./title";
import "./digital-advertising.css";

const ReachScene = createSceneLoader(() => import("./reach-scene"));

/** Everything after the stage: the idea, the documented scope, the approach and the two archive stories. Reveals run in fly mode only. */
function Sections() {
  const { mode, lenis } = useScrollRuntime();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, mode === "fly" && Boolean(lenis));
  return (
    <div ref={rootRef} className="da-sections">
      <section id="idea" className="da-idea spec-pad" aria-labelledby="idea-heading">
        <span className="da-kicker">{content.idea.kicker}</span>
        <Title id="idea-heading" parts={content.idea.title} />
        <div className="da-idea__body" data-reveal="">{content.idea.body.map(text => <p key={text}>{text}</p>)}</div>
        <AimDiagram nodes={content.idea.nodes} />
      </section>
      <ScopeList scope={content.scope} />
      <ProcessStrip process={content.process} />
      {content.cases.map((block, i) => <CaseBlock key={block.id} block={block} side={i % 2 === 0 ? "left" : "right"} />)}
    </div>
  );
}

/** Digital Advertising: a pinned "Reach, aimed." stage in fly mode, a calm static layout everywhere else, then reader-first sections. */
export function DigitalAdvertisingExperience() {
  return <PillarExperience content={digitalAdvertisingStageContent} Poster={DigitalAdvertisingPoster} Art={DigitalAdvertisingArt} Scene={ReachScene} After={Sections} />;
}
