import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { WorkGallery } from "@/components/work-gallery";
import { WorkProcess } from "@/components/work-process";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import { WorkHero } from "@/components/work-hero";
import { WorkTicker } from "@/components/work-ticker";
import { WorkManifesto } from "@/components/work-manifesto";
import { WorkMotion } from "@/components/work-motion";
import "@/components/aiwa-polish.css";
import "./work-directory.css";

export const metadata: Metadata = {
  title: "Selected Work | Aiwa Media Group",
  description: "Explore selected Aiwa Media Group identity, digital marketing, content production and commerce projects.",
  alternates: { canonical: "/work/" },
  openGraph: {
    title: "Selected Work — Aiwa Media Group",
    description: "Ideas that make noise. Explore the people, brands and creative projects behind Aiwa's work.",
    type: "website",
  },
};

export default function WorkDirectory() {
  return (
    <div className="aiwa-site work-page">
      <AiwaInnerHeader />
      <WorkMotion />
      <div className="work-progress" aria-hidden="true" data-work-progress />
      <main id="main-content">
        <WorkHero />
        <WorkTicker />
        <WorkManifesto />
        <section className="work-page__paper" aria-labelledby="work-index-title" id="work-index">
          <div className="work-page__index-header work-page__gutter" data-work-reveal>
            <div>
              <span className="work-page__eyebrow">01 / PORTFOLIO</span>
              <h2 id="work-index-title">Selected work<span>.</span></h2>
            </div>
            <p>The brands, ideas and digital experiences we have helped bring into focus.</p>
          </div>
          <WorkGallery />
          <p className="work-page__disclosure work-page__gutter">Illustrations shown are original conceptual editorial artwork, not documentary campaign photography.</p>
        </section>
        <section className="work-page__tech-callout work-page__gutter" aria-labelledby="work-tech-title" data-work-reveal>
          <div><span className="work-page__eyebrow">DEVELOPMENT / PRODUCTS / SYSTEMS</span><h2 id="work-tech-title">Beautifully<br/><em>engineered.</em></h2></div>
          <div><p>Explore responsive websites, AI products, business software and the technology behind them.</p><a className="work-page__contact-link" href="/work/technology">TECHNOLOGY PORTFOLIO <ArrowUpRight size={23} aria-hidden="true"/></a></div>
        </section>
        <WorkProcess />
        <section className="work-page__outro work-page__gutter" aria-labelledby="work-outro-title" data-work-reveal>
          <div className="work-ink work-ink--outro" aria-hidden="true"><InkCalligraphy word="oman" variant="background"/></div>
          <span className="work-page__eyebrow">HAVE SOMETHING IN MIND?</span>
          <h2 id="work-outro-title">LET’S MAKE<br/><em>SOME NOISE.</em></h2>
          <a href="/contact" className="work-page__contact-link">START A CONVERSATION <ArrowUpRight size={25} aria-hidden="true"/></a>
        </section>
      </main>
    </div>
  );
}
