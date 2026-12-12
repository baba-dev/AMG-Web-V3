"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { remapScroll, type Box } from "@/lib/widget-kit";
import { digitalAdvertisingContent as content } from "@/lib/digital-advertising";
import { useReveal } from "@/components/branding/use-reveal";
import { DigitalAdvertisingHero } from "./hero";
import { AimDiagram } from "./aim-diagram";
import { ScopeList } from "./scope-list";
import { ProcessStrip } from "./process-strip";
import { CaseBlock } from "./case-block";
import "./digital-advertising.css";

/** Digital Advertising: a "reach, aimed" hero, then reader-first sections built on archive artwork and original motion graphics. */
export function DigitalAdvertisingExperience() {
  const { mode, lenis, release, pinReady, webglMissing } = useScrollRuntime();
  // WebGL unavailable or the context lost: fall back to the static hero, keeping the reader's place relative to it.
  const [failed, setFailed] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const beforeFail = useRef<{ y: number; box: Box } | null>(null);
  const measure = (): Box | null => {
    const el = heroRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: rect.height };
  };
  const onFail = useCallback(() => {
    const el = heroRef.current;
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
  // No pin spacer here: once Lenis is up the layout is final, so the runtime can re-anchor or restore the reader's place.
  useEffect(() => { if (fly && lenis) pinReady(); }, [fly, lenis, pinReady]);
  const rootRef = useRef<HTMLElement>(null);
  useReveal(rootRef, fly && Boolean(lenis));
  return (
    <section ref={rootRef} id={content.rootId} className="da-root" data-widget-mode={fly ? "fly" : "static"} data-render-fallback={failed || webglMissing ? "webgl" : undefined} aria-labelledby="specialism-heading">
      <h1 id="specialism-heading" className="spec-detail__sr-only">{content.headingText}</h1>
      <DigitalAdvertisingHero heroRef={heroRef} fly={fly} onFail={onFail} />
      <section id="idea" className="da-idea spec-pad" aria-labelledby="idea-heading">
        <span className="spec-kicker">{content.idea.kicker}</span>
        <h2 id="idea-heading">{content.idea.title}</h2>
        <div className="da-idea__body" data-reveal="">{content.idea.body.map(text => <p key={text}>{text}</p>)}</div>
        <AimDiagram nodes={content.idea.nodes} />
      </section>
      <ScopeList scope={content.scope} />
      <ProcessStrip steps={content.process} />
      {content.cases.map((block, i) => <CaseBlock key={block.id} block={block} side={i % 2 === 0 ? "left" : "right"} />)}
      <section className="spec-detail__contact spec-pad da-finale" aria-labelledby="advertising-finale-heading">
        <h2 id="advertising-finale-heading" className="da-finale__line">{content.closingLine}</h2>
        <a href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
        <p className="da-finale__note">{content.conceptNote}</p>
      </section>
    </section>
  );
}
