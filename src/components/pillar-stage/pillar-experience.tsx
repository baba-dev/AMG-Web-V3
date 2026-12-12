"use client";
import { useCallback, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { ArrowUpRight } from "lucide-react";
import { PinnedStage } from "@/components/widget-kit/pinned-stage";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { remapScroll, type Box } from "@/lib/widget-kit";
import type { StageContent } from "@/lib/pillar-stage";
import { PillarOverlays } from "./pillar-overlays";
import { PillarRail } from "./pillar-rail";
import type { SceneProps } from "./scene-loader";
import "./pillar-stage.css";

function StaticTree({ content, Poster, Art, note }: { content: StageContent; Poster: ComponentType; Art: ComponentType<{ id: string }>; note: boolean }) {
  return (
    <>
      <header className="ps-hero spec-pad">
        <span className="spec-kicker">{content.kicker}</span>
        <p className="ps-hero__headline"><span>{content.heroHeadline[0]}</span><em>{content.heroHeadline[1]}</em></p>
      </header>
      <Poster />
      <ol className="ps-pillars spec-pad">
        {content.pillars.map(pillar => (
          <li key={pillar.id} className="ps-pillar-row" data-pillar-id={pillar.id}>
            <Art id={pillar.id} />
            <div>
              <span className="ps-pillar-row__kicker">{pillar.kicker} / <span data-pillar-label>{pillar.label}</span></span>
              <h2 className="ps-pillar-row__hook">{pillar.hook}</h2>
              <p className="ps-pillar-row__line">{pillar.line}</p>
            </div>
          </li>
        ))}
      </ol>
      {note && content.conceptNote && <p className="ps-concept ps-concept--static spec-pad">{content.conceptNote}</p>}
    </>
  );
}

/** `showLine` is false in fly mode, where the closing line already appears in the stage's last phase (each text once). */
function Finale({ content, showLine }: { content: StageContent; showLine: boolean }) {
  const headingId = content.rootId + "-finale-heading";
  return (
    <section className="spec-detail__contact spec-pad ps-finale" {...(showLine ? { "aria-labelledby": headingId } : { "aria-label": "Contact" })}>
      {showLine && <h2 id={headingId} className="ps-finale__line">{content.closingLine}</h2>}
      <a href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
      {content.conceptNote && <p className="ps-finale__note">{content.conceptNote}</p>}
    </section>
  );
}

/** A pillar page: pinned WebGL stage in fly mode, a calm static layout everywhere else (and whenever the scene fails). */
export function PillarExperience({ content, Poster, Art, Scene, After, finale = true, debugPrimary = true, scrollAnchor = true }: {
  content: StageContent; Poster: ComponentType; Art: ComponentType<{ id: string }>; Scene: ComponentType<SceneProps>;
  /** Optional reader-first sections rendered after the stage (or static layout) and before the finale. */
  After?: ComponentType;
  /** False when the page supplies its own ending: the concept note then sits with the stage instead. */
  finale?: boolean;
  /** False when another pinned stage on the page is the one the QA hooks should drive. */
  debugPrimary?: boolean;
  /** False when a later widget on the page owns scroll re-anchoring (the runtime tracks the first anchor). */
  scrollAnchor?: boolean;
}) {
  const { mode, release, webglMissing } = useScrollRuntime();
  const progressRef = useRef(0); // read by the render loop each frame; written by the stage
  // WebGL unavailable or the context lost: fall back to the static tree, keeping the reader's place in the section.
  const [failed, setFailed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const beforeFail = useRef<{ y: number; box: Box } | null>(null);
  const endRef = useRef<HTMLSpanElement>(null); // marks where the stage (or its static tree) ends and any `After` content begins
  const measure = (): Box | null => {
    const el = sectionRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const end = endRef.current?.getBoundingClientRect().top;
    return { top: rect.top + window.scrollY, height: end === undefined ? rect.height : end - rect.top };
  };
  const onFail = useCallback(() => {
    const el = sectionRef.current;
    const box = measure();
    if (el && box) beforeFail.current = { y: window.scrollY, box };
    release();
    setFailed(true);
  }, [release]);
  useLayoutEffect(() => {
    const before = beforeFail.current;
    const now = measure();
    if (!failed || !before || !now) return;
    window.scrollTo(0, Math.max(0, remapScroll(before.y, before.box, now)));
  }, [failed]);
  const fly = mode === "fly" && !failed;
  return (
    <section ref={sectionRef} id={content.rootId} className="ps-root" {...(scrollAnchor ? { "data-scroll-anchor": "" } : {})} data-widget-mode={fly ? "fly" : "static"} data-render-fallback={failed || webglMissing ? "webgl" : undefined} aria-labelledby="specialism-heading">
      <h1 id="specialism-heading" className="spec-detail__sr-only">{content.headingText}</h1>
      {fly ? (
        <div className="kit-stage-wrap">
          <PinnedStage id={content.rootId + "-stage"} label={content.headingText + ": five service pillars"} scrollLength={content.scrollLength} window={content.window} layerCount={content.pillars.length} debugPrimary={debugPrimary} onProgress={p => { progressRef.current = p; }}>
            <div className="ps-stage__scene" data-control-room=""><Scene progress={progressRef} onFail={onFail} /></div>
            <div className="ps-stage__scrim" aria-hidden="true" />
            <div className="ps-hero ps-hero--stage">
              <span className="spec-kicker">{content.kicker}</span>
              <p className="ps-hero__headline"><span>{content.heroHeadline[0]}</span><em>{content.heroHeadline[1]}</em></p>
              <span className="ps-hero__cue" aria-hidden="true">SCROLL</span>
            </div>
            <PillarOverlays pillars={content.pillars} />
            <PillarRail pillars={content.pillars} />
            <div className="ps-closing"><p className="ps-closing__line">{content.closingLine}</p></div>
            {!finale && content.conceptNote && <p className="ps-concept">{content.conceptNote}</p>}
          </PinnedStage>
        </div>
      ) : <StaticTree content={content} Poster={Poster} Art={Art} note={!finale} />}
      <span ref={endRef} aria-hidden="true" style={{ display: "block", height: 0 }} />
      {After && <After />}
      {finale && <Finale content={content} showLine={!fly} />}
    </section>
  );
}
