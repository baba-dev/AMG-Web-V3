"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { homepageVoices, voiceLogo } from "@/lib/testimonials";
import "./aiwa-testimonials.css";

const items = homepageVoices();
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Homepage "Client Voices": one statement at a time with the client's logo, changed only by the reader (never advances
 * by itself, so there is nothing to pause). Scroll writes `--voices-p` (entrance) and `--voices-s` (parallax) straight to the
 * DOM, so scrolling causes no React renders; the CSS resting state is the fully visible one.
 */
export function AiwaTestimonials() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const root = useRef<HTMLElement>(null);
  const show = (n: number, d?: 1 | -1) => { if (n === i) return; setDir(d ?? (n > i ? 1 : -1)); setI(n); };
  const go = (d: 1 | -1) => show((i + d + items.length) % items.length, d);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let raf = 0, live = false;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const write = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      el.style.setProperty("--voices-p", clamp((vh - r.top) / (vh * 0.75)).toFixed(3));
      el.style.setProperty("--voices-s", clamp((vh - r.top) / (vh + r.height)).toFixed(3));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(write); };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !live) { live = true; window.addEventListener("scroll", queue, { passive: true }); window.addEventListener("resize", queue); queue(); }
      else if (!e.isIntersecting && live) { live = false; window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); }
    }, { rootMargin: "20% 0px" });
    // Start from the pre-entrance state only once the observer is armed, so no-JS and failed scripts keep the visible state.
    write(); el.dataset.motion = "on";
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("scroll", queue); window.removeEventListener("resize", queue); };
  }, []);

  return (
    <section ref={root} className="aiwa-voices" id="client-voices" aria-labelledby="aiwa-voices-heading">
      <div className="aiwa-voices__top">
        <p className="aiwa-voices__eyebrow">Client Voices</p>
        <Link href="/about/testimonials" className="aiwa-voices__all">READ ALL TESTIMONIALS <ArrowUpRight size={20} aria-hidden="true" /></Link>
      </div>
      <h2 id="aiwa-voices-heading" className="aiwa-voices__heading"><span>What clients say.</span></h2>
      <div className="aiwa-voices__stage" data-dir={dir} aria-live="polite">
        {items.map((t, n) => (
          <figure key={t.id} data-voice={t.id} hidden={n !== i || undefined} className="aiwa-voices__slide">
            <div className="aiwa-voices__copy">
              <blockquote>{t.short}</blockquote>
              <figcaption><strong>{t.company}</strong> {t.sectorLine}</figcaption>
            </div>
            <div className="aiwa-voices__logo">
              <span className="aiwa-voices__no" aria-hidden="true">{pad(n + 1)}</span>
              {/* Pre-generated 300/600 WebP pair; the static export has no image optimizer. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={voiceLogo(t.clientId!, 300)} srcSet={voiceLogo(t.clientId!, 300) + " 300w, " + voiceLogo(t.clientId!, 600) + " 600w"} sizes="(max-width: 899px) 60vw, 34vw" width={300} height={300} alt={t.company + " logo"} loading="lazy" decoding="async" />
            </div>
          </figure>
        ))}
      </div>
      <div className="aiwa-voices__controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous statement"><ArrowLeft size={20} aria-hidden="true" /></button>
        <div className="aiwa-voices__dots" role="group" aria-label="Choose a statement">
          {items.map((t, n) => <button key={t.id} type="button" aria-label={"Show statement " + (n + 1) + ": " + t.company} aria-current={n === i ? "true" : undefined} onClick={() => show(n)}><span aria-hidden="true" /></button>)}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next statement"><ArrowRight size={20} aria-hidden="true" /></button>
        <p className="aiwa-voices__count" aria-hidden="true">{pad(i + 1)} / {pad(items.length)}</p>
        <span className="aiwa-voices__rail" aria-hidden="true"><i style={{ transform: "scaleX(" + (i + 1) / items.length + ")" }} /></span>
      </div>
    </section>
  );
}
