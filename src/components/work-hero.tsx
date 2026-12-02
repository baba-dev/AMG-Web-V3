import { ArrowDown } from "lucide-react";
import { workProjects } from "@/lib/work/projects";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import { WorkHeroFrame } from "@/components/work-hero-frame";
import "./work-hero.css";

/** Project-first cinematic opening, with real document flow and no scroll hijack. */
export function WorkHero() {
  const items = workProjects.map((project) => ({
    slug: project.slug, client: project.client, artwork: project.artwork, alt: project.alt,
  }));
  return (
    <section className="work-hero" aria-labelledby="work-opening-title" data-work-hero>
      <div className="work-hero__main work-page__gutter">
        <div className="work-hero__type">
          <div className="work-hero__ink" aria-hidden="true"><InkCalligraphy word="design" variant="header"/></div>
          <h1 id="work-opening-title">
            <span><span>IDEAS</span></span>
            <span><span>THAT MAKE</span></span>
            <span className="work-hero__last">
              <em>NOISE.</em>
              <svg className="work-hero__scribble" viewBox="0 0 380 24" aria-hidden="true" focusable="false">
                <path d="M3 17 Q177 -5 377 12 M57 23 Q235 4 347 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" pathLength="1"/>
              </svg>
            </span>
          </h1>
          <p>Work with impact. Ideas with identity. Creative thinking made real for brands and businesses.</p>
        </div>
        <WorkHeroFrame items={items}/>
      </div>
      <div className="work-hero__bottom work-page__gutter">
        <a href="#work-index" aria-label="Explore the selected projects">
          EXPLORE THE WORK <ArrowDown size={22} aria-hidden="true"/>
        </a>
      </div>
    </section>
  );
}
