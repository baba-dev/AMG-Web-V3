import { getWorkProject } from "@/lib/work/projects";
import { WorkHeroFrame, type WorkHeroItem } from "@/components/work-hero-frame";
import { authenticMediaForRole, mediaForRole } from "@/lib/work/media";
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
          <h1 id="work-opening-title">
            <span><span>IDEAS</span></span>
            <span><span>THAT MAKE</span></span>
            <span className="work-hero__last"><em>NOISE.</em></span>
          </h1>
        </div>
        <WorkHeroFrame items={items}/>
      </div>
      <WorkHeroSignal />
    </section>
  );
}
