"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Item = Readonly<{ slug: string; client: string; artwork: `/media/work/${string}.svg`; alt: string }>;

const sparkle = (x: number, y: number, r: number) =>
  `M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`;

/** Featured project frame: cycles through all six projects while visible, until the visitor chooses one. */
export function WorkHeroFrame({ items }: { items: readonly Item[] }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const item = items[active];

  useEffect(() => {
    const root = ref.current;
    if (!root || touched || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.3 });
    io.observe(root);
    const id = window.setInterval(() => {
      if (visible && !root.matches(":hover,:focus-within")) setActive((value) => (value + 1) % items.length);
    }, 5200);
    return () => { io.disconnect(); window.clearInterval(id); };
  }, [touched, items.length]);

  return (
    <div className="work-hero__frame" ref={ref} data-work-pause>
      <div className="work-hero__frame-inner">
        <Link href={"/work/" + item.slug} className="work-hero__frame-link" aria-label={"Explore " + item.client + " project overview"}>
          {items.map((slide, index) => (
            <Image key={slide.slug} className="work-hero__slide" data-active={index === active ? "true" : "false"}
              src={slide.artwork} width={960} height={740} alt={index === active ? slide.alt : ""} aria-hidden={index === active ? undefined : true}
              unoptimized priority={index === 0} loading={index === 0 ? "eager" : "lazy"} sizes="(max-width: 767px) 90vw, 49vw"/>
          ))}
          <span className="work-hero__frame-scan" aria-hidden="true"/>
          <span className="work-hero__frame-corner" aria-hidden="true"><ArrowUpRight size={24}/></span>
        </Link>
        <svg className="work-hero__sparkles" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <path className="work-hero__spark work-hero__spark--a" d={sparkle(8, 12, 5)} fill="currentColor"/>
          <path className="work-hero__spark work-hero__spark--b" d={sparkle(93, 30, 4)} fill="currentColor"/>
          <path className="work-hero__spark work-hero__spark--c" d={sparkle(14, 90, 3.5)} fill="currentColor"/>
        </svg>
      </div>
      <div className="work-hero__frame-meta">
        <div><span>FEATURED / {String(active + 1).padStart(2, "0")}—{String(items.length).padStart(2, "0")}</span><strong>{item.client}</strong></div>
        <div className="work-hero__dots" role="group" aria-label="Choose a featured project">
          {items.map((slide, index) => (
            <button key={slide.slug} type="button" aria-pressed={index === active} aria-label={slide.client}
              onClick={() => { setTouched(true); setActive(index); }}><span aria-hidden="true"/></button>
          ))}
        </div>
      </div>
    </div>
  );
}
