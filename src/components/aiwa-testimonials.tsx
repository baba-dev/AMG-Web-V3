"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { homepageShorts } from "@/lib/testimonials";
import "./aiwa-testimonials.css";

const items = homepageShorts();

/** Homepage "Client Voices": one short statement at a time, changed only by the reader. Never advances by itself, so there is nothing to pause. */
export function AiwaTestimonials() {
  const [i, setI] = useState(0);
  const go = (d: number) => setI(n => (n + d + items.length) % items.length);
  return (
    <section className="aiwa-voices" id="client-voices" aria-labelledby="aiwa-voices-heading">
      <div className="aiwa-voices__top">
        <p className="aiwa-voices__eyebrow">Client Voices</p>
        <Link href="/about/testimonials" className="aiwa-voices__all">READ ALL TESTIMONIALS <ArrowUpRight size={20} aria-hidden="true" /></Link>
      </div>
      <h2 id="aiwa-voices-heading" className="aiwa-voices__heading">What clients say.</h2>
      <div className="aiwa-voices__stage" aria-live="polite">
        {items.map((t, n) => (
          <figure key={t.id} data-voice={t.id} hidden={n !== i || undefined} className="aiwa-voices__slide">
            <blockquote>{t.short}</blockquote>
            <figcaption><strong>{t.company}</strong> {t.sectorLine}</figcaption>
          </figure>
        ))}
      </div>
      <div className="aiwa-voices__controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous statement"><ArrowLeft size={20} aria-hidden="true" /></button>
        <div className="aiwa-voices__dots" role="group" aria-label="Choose a statement">
          {items.map((t, n) => <button key={t.id} type="button" aria-label={"Show statement " + (n + 1) + ": " + t.company} aria-current={n === i ? "true" : undefined} onClick={() => setI(n)}><span aria-hidden="true" /></button>)}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next statement"><ArrowRight size={20} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
