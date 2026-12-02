"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import "./aiwa-about.css";

const headline = [
  { text: "CREATIVE MEDIA FOR", italic: false },
  { text: "BRAVE BRANDS.", italic: true },
] as const;

// Four published-work cards. Images are Aiwa's own archive (see
// public/media/archive/README.md); copy describes capabilities only and
// makes no client-result claims.
const cards = [
  {
    tag: "01 / BRANDING",
    hook: "Look unmistakable.",
    title: "Brand & campaign design",
    copy: "Identity and campaign artwork designed to be recognised at a glance.",
    src: "/media/archive/ridhwan-showcase.webp",
    alt: "Aiwa's published product-campaign collage for an optical retailer",
    position: "center 42%",
  },
  {
    tag: "02 / DIGITAL MARKETING",
    hook: "Speak both languages.",
    title: "Bilingual campaigns",
    copy: "Arabic and English campaign work for retail and digital channels, built to move people to act.",
    src: "/media/archive/casabella-discount.webp",
    alt: "Aiwa's published bilingual retail campaign artwork for Casabella",
    position: "center",
  },
  {
    tag: "03 / PRODUCTION",
    hook: "Make the product the hero.",
    title: "Product & content production",
    copy: "Product-led visuals and content, taken from the first idea to finished artwork.",
    src: "/media/archive/mymo-coffee.webp",
    alt: "Aiwa's published MYMO Express product campaign artwork",
    position: "center",
  },
  {
    tag: "04 / ONE TEAM",
    hook: "One team. Every channel.",
    title: "Strategy, events & technology",
    copy: "Strategy, events and technology work alongside creative, under one roof in Muscat.",
    src: "/media/archive/production-team.webp",
    alt: "Production image published in Aiwa's former company-site gallery",
    position: "center 38%",
  },
] as const;

const ghost = "STRATEGY ✦ BRAND ✦ CREATE ✦ LAUNCH ✦ STRATEGY ✦ BRAND ✦ CREATE ✦ LAUNCH ✦";

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (n: number) => {
  const t = clamp01(n);
  return t * t * (3 - 2 * t);
};

export function AiwaAbout() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  const eyebrowRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 1100px)");
    let animationFrame = 0;

    const reveal = (element: HTMLElement | null, amount: number, offset = 32, x = 0) => {
      if (!element) return;
      const opacity = clamp01(amount);
      element.style.opacity = opacity.toFixed(3);
      element.style.transform =
        "translate3d(" + ((1 - opacity) * x).toFixed(2) + "px," + ((1 - opacity) * offset).toFixed(2) + "px,0)";
    };

    const paint = () => {
      animationFrame = 0;

      // Progressive scroll reveal begins when About first enters the viewport
      // and finishes when the section reaches the top. Nothing is pinned or
      // hijacked: the page scrolls normally and every state is reversible.
      const rect = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress = clamp01((viewport - rect.top) / Math.max(1, viewport * 0.93));

      section.style.setProperty("--aiwa-about-progress", progress.toFixed(4));

      reveal(eyebrowRef.current, smooth((progress - 0.015) / 0.20), 16);

      wordsRef.current.forEach((word, index) => {
        if (!word) return;
        const amount = smooth((progress - (0.055 + index * 0.12)) / 0.46);
        word.style.opacity = amount.toFixed(3);
        word.style.transform =
          "translate3d(0," + ((1 - amount) * 113).toFixed(2) +
          "%,0) skewY(" + ((1 - amount) * 3.25).toFixed(2) + "deg)";
      });

      reveal(copyRef.current, smooth((progress - 0.49) / 0.36), 37);
      reveal(ctaRef.current, smooth((progress - 0.62) / 0.37), 25);

      // Cards slide in from the right, one after another (wide screens);
      // on narrow screens the row is a native swipeable strip, so only fade.
      const sideways = wide.matches ? 120 : 0;
      cardsRef.current.forEach((card, index) => {
        reveal(card, smooth((progress - (0.30 + index * 0.09)) / 0.34), 28, sideways * (1 + index * 0.35));
      });

      // The outlined backdrop words travel against the cards.
      if (ghostRef.current) {
        ghostRef.current.style.transform =
          "translate3d(" + (-progress * window.innerWidth * 0.14).toFixed(1) + "px,0,0)";
      }
      if (barRef.current) {
        barRef.current.style.transform = "scaleX(" + smooth((progress - 0.3) / 0.7).toFixed(4) + ")";
      }
      if (ruleRef.current) {
        ruleRef.current.style.transform =
          "scaleX(" + smooth((progress - 0.37) / 0.43).toFixed(4) + ")";
      }
    };

    const refresh = () => {
      if (motion.matches) {
        section.dataset.motion = "reduced";
        section.style.removeProperty("--aiwa-about-progress");
        // Remove inline scrub styles when motion preference changes.
        const elements: (HTMLElement | null)[] = [
          eyebrowRef.current, copyRef.current, ctaRef.current, ruleRef.current,
          ghostRef.current, barRef.current, ...wordsRef.current, ...cardsRef.current,
        ];
        elements.forEach((element) => {
          element?.style.removeProperty("opacity");
          element?.style.removeProperty("transform");
        });
        return;
      }
      // Set motion mode only after initial styles are available, to ensure
      // graceful no-JS rendering and no permanently hidden content.
      section.dataset.motion = "scrub";
      paint();
    };

    const onScroll = () => {
      if (motion.matches || animationFrame) return;
      animationFrame = window.requestAnimationFrame(paint);
    };

    refresh();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    motion.addEventListener("change", refresh);
    wide.addEventListener("change", refresh);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      motion.removeEventListener("change", refresh);
      wide.removeEventListener("change", refresh);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="aiwa-about"
      id="about"
      aria-labelledby="aiwa-about-heading"
    >
      <div className="aiwa-about__head">
        <div className="aiwa-about__title">
          <span ref={eyebrowRef} className="aiwa-about__eyebrow">
            04 / ABOUT US
          </span>
          <h2 className="aiwa-about__heading" id="aiwa-about-heading">
            {headline.map(({ text, italic }, index) => (
              <span className="aiwa-about__line" key={text}>
                <span
                  ref={(element) => { wordsRef.current[index] = element; }}
                  className="aiwa-about__line-text"
                >
                  {italic ? <em>{text}</em> : text}
                </span>
              </span>
            ))}
          </h2>
        </div>

        <div className="aiwa-about__aside">
          <p ref={copyRef} className="aiwa-about__description">
            Aiwa Media Group brings strategy, branding, digital marketing,
            production, events and technology together. We create work that
            cuts through the noise and builds a presence worth remembering.
          </p>
          <a
            ref={ctaRef}
            className="aiwa-about__cta"
            href="/about"
            aria-label="Learn more about Aiwa Media Group"
          >
            <span>LEARN MORE</span>
            <span className="aiwa-about__cta-icon" aria-hidden="true">
              <ArrowUpRight size={21} strokeWidth={1.8} />
            </span>
          </a>
        </div>
      </div>

      <div ref={ruleRef} className="aiwa-about__rule" aria-hidden="true" />

      <div className="aiwa-about__stage">
        <div ref={ghostRef} className="aiwa-about__ghost" aria-hidden="true">{ghost}</div>
        <div
          className="aiwa-about__track"
          role="region"
          aria-label="What Aiwa does, with published work"
          tabIndex={0}
        >
          {cards.map((card, index) => (
            <article
              className="aiwa-about-card"
              key={card.src}
              ref={(element) => { cardsRef.current[index] = element; }}
            >
              <figure className="aiwa-about-card__art">
                <Image
                  className="aiwa-about-card__image"
                  src={card.src}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 700px) 86vw, (max-width: 1099px) 46vw, 24vw"
                  style={{ objectPosition: card.position }}
                  unoptimized
                  loading="lazy"
                  draggable={false}
                />
                <figcaption className="aiwa-about-card__tag">{card.tag}</figcaption>
              </figure>
              <p className="aiwa-about-card__hook">{card.hook}</p>
              <h3>{card.title}</h3>
              <p className="aiwa-about-card__copy">{card.copy}</p>
            </article>
          ))}
        </div>
        <div className="aiwa-about__rail" aria-hidden="true"><span ref={barRef} /></div>
      </div>
    </section>
  );
}
