"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useScrollRuntime } from "@/components/widget-kit/scroll-runtime";
import { ArrowUpRight } from "lucide-react";
import { remapScroll, type Box } from "@/lib/widget-kit";
import { testimonialsContent as content } from "@/lib/testimonials";
import { TestimonialsHero } from "./hero";
import { Connections } from "./connections";
import { FeaturedQuote } from "./featured-quote";
import { TestimonialGrid } from "./testimonial-grid";
import { useReveal } from "./use-reveal";
import "./testimonials.css";

/** Customer Testimonials: a constellation hero, then reader-first sections. */
export function TestimonialsExperience() {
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
    <section ref={rootRef} id={content.rootId} className="tm-root" data-widget-mode={fly ? "fly" : "static"} data-render-fallback={failed || webglMissing ? "webgl" : undefined} aria-labelledby="specialism-heading">
      <h1 id="specialism-heading" className="spec-detail__sr-only">{content.headingText}</h1>
      <TestimonialsHero heroRef={heroRef} fly={fly} onFail={onFail} />
      <FeaturedQuote />
      <TestimonialGrid />
      <Connections />
      <section className="spec-detail__contact spec-pad tm-finale" aria-labelledby="tm-finale-heading">
        <h2 id="tm-finale-heading" className="tm-finale__line">{content.closingLine}</h2>
        <a href="/contact#enquiries">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></a>
        <p className="tm-finale__note">{content.conceptNote}</p>
      </section>
    </section>
  );
}
