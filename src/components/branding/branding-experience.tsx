"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { remapScroll, type Box } from "@/lib/widget-kit";
import { brandingContent as content } from "@/lib/branding";
import { BrandingHero } from "./hero";
import { CaseBlock } from "./case-block";
import { IdentityDiagram } from "./identity-diagram";
import { ProcessStrip } from "./process-strip";
import { useReveal } from "./use-reveal";
import "./branding.css";

/** Branding: an identity-forming hero, then reader-first sections built on archive artwork and original motion graphics. */
export function BrandingExperience() {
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
    const box = heroRef.current ? { top: heroRef.current.getBoundingClientRect().top + window.scrollY, height: heroRef.current.getBoundingClientRect().height } : null;
    if (box) beforeFail.current = { y: window.scrollY, box };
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
    <section ref={rootRef} id={content.rootId} className="br-root" data-widget-mode={fly ? "fly" : "static"} data-render-fallback={failed || webglMissing ? "webgl" : undefined} aria-labelledby="specialism-heading">
      <h1 id="specialism-heading" className="spec-detail__sr-only">{content.headingText}</h1>
      <BrandingHero heroRef={heroRef} fly={fly} onFail={onFail} />
      <section id="idea" className="br-idea spec-pad" aria-labelledby="idea-heading">
        <span className="spec-kicker">{content.idea.kicker}</span>
        <h2 id="idea-heading">{content.idea.title}</h2>
        <div className="br-idea__body" data-reveal="">{content.idea.body.map(text => <p key={text}>{text}</p>)}</div>
        <IdentityDiagram nodes={content.idea.nodes} />
      </section>
      {content.cases.map((block, i) => <CaseBlock key={block.id} block={block} side={i % 2 === 0 ? "left" : "right"} />)}
      <ProcessStrip steps={content.process} />
      <section className="spec-detail__contact spec-pad br-finale" aria-labelledby="branding-finale-heading">
        <h2 id="branding-finale-heading" className="br-finale__line">{content.closingLine}</h2>
        <a href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
        <p className="br-finale__note">{content.conceptNote}</p>
      </section>
    </section>
  );
}
