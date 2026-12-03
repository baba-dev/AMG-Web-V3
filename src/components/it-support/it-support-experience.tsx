"use client";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { PinnedStage } from "@/components/widget-kit/pinned-stage";
import { remapScroll, type Box } from "@/lib/widget-kit";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { closingLine, conceptNote, heroHeadline, itWindow, pillars } from "@/lib/it-support";
import { ControlRoomLoader } from "./control-room-loader";
import { PillarArt } from "./pillar-art";
import { PillarOverlays } from "./pillar-overlay";
import { PillarRail } from "./pillar-rail";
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

/** `showLine` is false in fly mode, where the closing line already appears in the stage's last phase (each text once). */
function Finale({ showLine }: { showLine: boolean }) {
  return (
    <section className="spec-detail__contact spec-pad it-finale" {...(showLine ? { "aria-labelledby": "it-finale-heading" } : { "aria-label": "Contact" })}>
      {showLine && <h2 id="it-finale-heading" className="it-finale__line">{closingLine}</h2>}
      <a href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
      <p className="it-finale__note">{conceptNote}</p>
    </section>
  );
}

/** IT Support: pinned WebGL Control Room in fly mode, a calm static layout everywhere else. */
export function ItSupportExperience() {
  const { mode, release, webglMissing } = useScrollRuntime();
  const progressRef = useRef(0); // read by the render loop each frame; written by the stage
  // WebGL unavailable or the context lost: fall back to the static tree, keeping the reader's place in the section.
  const [failed, setFailed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const beforeFail = useRef<{ y: number; box: Box } | null>(null);
  const measure = (): Box | null => {
    const el = sectionRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: rect.height };
  };
  const onFail = useCallback(() => {
    const el = sectionRef.current;
    if (el) { const rect = el.getBoundingClientRect(); beforeFail.current = { y: window.scrollY, box: { top: rect.top + window.scrollY, height: rect.height } }; }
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
    <section ref={sectionRef} id="it-support" className="it-support" data-scroll-anchor="" data-widget-mode={fly ? "fly" : "static"} data-render-fallback={failed || webglMissing ? "webgl" : undefined} aria-labelledby="specialism-heading">
      <h1 id="specialism-heading" className="spec-detail__sr-only">IT Support</h1>
      {fly ? (
        <div className="kit-stage-wrap">
          <PinnedStage id="it-support-stage" label="IT Support: five service pillars" scrollLength="800%" window={itWindow} layerCount={pillars.length} onProgress={p => { progressRef.current = p; }}>
            <div className="it-stage__scene" data-control-room=""><ControlRoomLoader progress={progressRef} onFail={onFail} /></div>
            <div className="it-stage__scrim" aria-hidden="true" />
            <div className="it-hero it-hero--stage">
              <span className="spec-kicker">IT SUPPORT / MUSCAT</span>
              <p className="it-hero__headline"><span>{heroHeadline[0]}</span><em>{heroHeadline[1]}</em></p>
              <span className="it-hero__cue" aria-hidden="true">SCROLL</span>
            </div>
            <PillarOverlays />
            <PillarRail />
            <div className="it-closing"><p className="it-closing__line">{closingLine}</p></div>
          </PinnedStage>
        </div>
      ) : <StaticTree />}
      <Finale showLine={!fly} />
    </section>
  );
}
