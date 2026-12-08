"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { homepageShorts, testimonialsContent } from "@/lib/testimonials";

const items = homepageShorts();

/** One statement at a time, changed only by the reader (previous and next wrap). Never advances by itself. */
export function FeaturedQuote() {
  const [i, setI] = useState(0);
  const item = items[i];
  const go = (d: number) => setI(n => (n + d + items.length) % items.length);
  return (
    <section id="featured" className="tm-featured spec-pad" aria-labelledby="tm-featured-heading">
      <span id="tm-featured-heading" className="spec-kicker">{testimonialsContent.featuredLabel}</span>
      <div aria-live="polite">
        <blockquote className="tm-featured__quote" data-reveal="">{item.short}</blockquote>
        <p className="tm-featured__who"><strong>{item.company}</strong> {item.sectorLine}</p>
      </div>
      <div className="tm-featured__controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous statement"><ArrowLeft size={20} aria-hidden="true" /> PREVIOUS</button>
        <span className="tm-featured__count">{i + 1} of {items.length}</span>
        <button type="button" onClick={() => go(1)} aria-label="Next statement">NEXT <ArrowRight size={20} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
