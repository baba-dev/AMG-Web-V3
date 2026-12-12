"use client";
import { useRef } from "react";
import { PillarExperience } from "@/components/pillar-stage/pillar-experience";
import { createSceneLoader } from "@/components/pillar-stage/scene-loader";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { useReveal } from "@/components/branding/use-reveal";
import { audioContent as content, audioStageContent } from "@/lib/audio";
import { AudioArt, AudioPoster } from "./static-art";
import { SoundPath } from "./sound-path";
import { ScopeList } from "./scope-list";
import { ProcessStrip } from "./process-strip";
import { Languages } from "./languages";
import { Title } from "./title";
import "./audio.css";

const SoundScene = createSceneLoader(() => import("./sound-scene"));

/** Everything after the stage: the idea, the documented scope, the approach and the languages. Reveals run in fly mode only. */
function Sections() {
  const { mode, lenis } = useScrollRuntime();
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, mode === "fly" && Boolean(lenis));
  return (
    <div ref={rootRef} className="au-sections">
      <section id="idea" className="au-idea spec-pad" aria-labelledby="idea-heading">
        <span className="au-kicker">{content.idea.kicker}</span>
        <Title id="idea-heading" parts={content.idea.title} />
        <div className="au-idea__body" data-reveal="">{content.idea.body.map(text => <p key={text}>{text}</p>)}</div>
        <SoundPath nodes={content.idea.nodes} />
      </section>
      <ScopeList scope={content.scope} />
      <ProcessStrip process={content.process} />
      <Languages languages={content.languages} />
    </div>
  );
}

/** Audio: a pinned "Hear it." stage in fly mode, a calm static layout everywhere else, then reader-first sections. */
export function AudioExperience() {
  return <PillarExperience content={audioStageContent} Poster={AudioPoster} Art={AudioArt} Scene={SoundScene} After={Sections} />;
}
