"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export type WorkHeroItem = Readonly<{
  slug: string; client: string; title: string; discipline: string; description: string;
  artwork: string; alt: string; source: string; archive: boolean;
}>;

const intervalMs = 6500;

/** A controlled, progressively enhanced gallery. Playback is suspended when
 * offscreen, hidden, hovered, focused, or reduced motion is requested. */
export function WorkHeroFrame({ items }: { items: readonly WorkHeroItem[] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const running = playing && !reduced && visible && !hidden && !hovered && !focused && items.length > 1;
  const item = items[active];

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(query.matches);
    const syncVisibility = () => setHidden(document.hidden);
    syncMotion(); syncVisibility();
    query.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    // Without an observer, manual navigation remains available.
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= .25), { threshold: [.25] })
      : undefined;
    observer?.observe(node);
    return () => {
      observer?.disconnect();
      query.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % items.length), intervalMs);
    return () => window.clearTimeout(timer);
  }, [running, active, items.length]);

  function select(index: number) {
    setPlaying(false);
    setActive((index + items.length) % items.length);
  }

  return (
    <div className="work-hero__frame" ref={root} role="region" aria-label="Featured projects"
      aria-roledescription="carousel" data-playing={running}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="work-hero__frame-inner">
        <Link href={"/work/" + item.slug} className="work-hero__frame-link" aria-label={"Explore " + item.client + " project overview"}>
          {items.map((slide, index) => (
            <Image key={slide.slug} className="work-hero__slide" data-active={index === active} data-archive={slide.archive}
              src={slide.artwork} width={960} height={740} alt={index === active ? slide.alt : ""}
              aria-hidden={index !== active} unoptimized loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "low"} sizes="(max-width: 767px) 90vw, 49vw"/>
          ))}
          <span className="work-hero__frame-corner" aria-hidden="true"><ArrowUpRight size={22}/></span>
        </Link>
      </div>
      <div className="work-hero__source">{item.source}</div>
      <div className="work-hero__frame-meta">
        <div className="work-hero__project" aria-live={running ? "off" : "polite"} aria-atomic="true">
          <span className="work-hero__category">{item.discipline}</span>
          <strong>{item.client}</strong>
          <p>{item.title} — {item.description}</p>
        </div>
        <Link className="work-hero__project-link" href={"/work/" + item.slug}>VIEW PROJECT <ArrowUpRight size={17} aria-hidden="true"/></Link>
      </div>
      <div className="work-hero__controls">
        <div className="work-hero__pagination" role="group" aria-label="Choose a featured project">
          {items.map((slide, index) => (
            <button key={slide.slug} type="button" aria-pressed={index === active} aria-label={slide.client}
              onClick={() => select(index)}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span></button>
          ))}
          <span className="work-hero__total" aria-hidden="true">/ {String(items.length).padStart(2, "0")}</span>
        </div>
        <div className="work-hero__transport" role="group" aria-label="Featured project playback">
          <button type="button" aria-label="Previous project" onClick={() => select(active - 1)}><ChevronLeft size={19} aria-hidden="true"/></button>
          <button type="button" aria-label={playing && !reduced ? "Pause featured projects" : "Play featured projects"}
            disabled={reduced} onClick={() => setPlaying(value => !value)}>
            {playing && !reduced ? <Pause size={17} aria-hidden="true"/> : <Play size={17} aria-hidden="true"/>}
          </button>
          <button type="button" aria-label="Next project" onClick={() => select(active + 1)}><ChevronRight size={19} aria-hidden="true"/></button>
        </div>
      </div>
      <div className="work-hero__progress" aria-hidden="true">
        {running && <span key={active} style={{ animationDuration: intervalMs + "ms" }}/>}
      </div>
    </div>
  );
}
