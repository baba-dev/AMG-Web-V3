import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getWorkProject } from "@/lib/work/projects";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import { WorkHeroFrame, type WorkHeroItem } from "@/components/work-hero-frame";
import { authenticMediaForRole, mediaForRole } from "@/lib/work/media";
import { WorkEnquiryLink } from "./work-enquiry-link";
import { WorkHeroSignal } from "@/components/work-hero-signal";
import "./work-hero.css";

/** Curated examples, not a second project registry. Archive images are
 * published Aiwa assets; the technology illustration is explicitly labelled. */
const featured = ["mymo-express", "casabella-oman", "vitamin-phones"] as const;
const items: WorkHeroItem[] = featured.map(slug => {
  const project = getWorkProject(slug);
  if (!project) throw new Error("Missing featured Work project: " + slug);
  const media = authenticMediaForRole(project.media, "execution-showcase")
    ?? mediaForRole(project.media, "landscape-cover");
  const archive = media.provenance === "published-aiwa-archive";
  return {
    slug: project.slug, client: project.client, title: project.title,
    discipline: project.discipline, description: project.shortDescription,
    media,
    source: archive ? "PUBLISHED AIWA ARCHIVE" : "CONCEPTUAL EDITORIAL ART",
    archive,
  };
});

export function WorkHero() {
  return (
    <section className="work-hero" aria-labelledby="work-opening-title" data-work-hero>
      <div className="work-hero__main work-page__gutter">
        <div className="work-hero__type">
          <div className="work-hero__ink" aria-hidden="true"><InkCalligraphy word="design" variant="header"/></div>
          <h1 id="work-opening-title">
            <span><span>IDEAS</span></span>
            <span><span>THAT MAKE</span></span>
            <span className="work-hero__last"><em>
              <span className="work-hero__sr">NOISE.</span>
              {Array.from("NOISE.").map((letter, index) => (
                <span key={index} className="work-hero__letter" aria-hidden="true" style={{ "--i": index } as React.CSSProperties}>{letter}</span>
              ))}
            </em></span>
          </h1>
          <p>From identities that stand out to digital experiences that move businesses forward. Made in Muscat, built to be remembered.</p>
          <div className="work-hero__actions">
            <a className="work-hero__browse" href="#work-index">EXPLORE THE WORK <ArrowDown size={20} aria-hidden="true"/></a>
            <WorkEnquiryLink context={{origin:"work"}} placement="work-hero" className="work-proof__link">START A PROJECT <ArrowUpRight size={18} aria-hidden="true"/></WorkEnquiryLink>
          </div>
        </div>
        <WorkHeroFrame items={items}/>
      </div>
      <WorkHeroSignal />
    </section>
  );
}
