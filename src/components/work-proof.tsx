import { legacyEvidenceHref } from "@/lib/legacy-evidence";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { workProjects } from "@/lib/work/projects";
import { showcaseChapters, legacyCaseSource } from "@/lib/work/case-study-showcase";
import { technologyFlagship } from "@/lib/work/technology";
import { TechImage } from "@/components/technology/tech-media";

/** Text names avoid expanding directory-only or pending logo permissions.
 * All names and links come from the existing public Work catalogue. */
export function WorkTrust() {
  const selected = workProjects.filter(project => project.slug !== "best-genetco");
  return (
    <section className="work-trust work-page__gutter" aria-labelledby="work-trust-title">
      <div className="work-trust__intro">
        <h2 id="work-trust-title">Good company.</h2>
        <Link href="/about/clients" className="work-proof__link">CLIENT DIRECTORY <ArrowUpRight size={19} aria-hidden="true"/></Link>
      </div>
      <ul className="work-trust__names" aria-label="Selected brands from our published work">
        {selected.map(project => <li key={project.slug}><Link href={"/work/" + project.slug}>{project.client}<ArrowUpRight size={15} aria-hidden="true"/></Link></li>)}
      </ul>
    </section>
  );
}

/** Reported historical figures, not new measurements or typical outcomes. */
export function WorkEvidence() {
  const chapters = showcaseChapters.filter(chapter => chapter.status === "historical-case-study" && chapter.metrics.length > 0);
  return (
    <section className="work-evidence work-page__gutter" aria-labelledby="work-evidence-title">
      <div className="work-evidence__intro">
        <div><span className="work-page__eyebrow">CAMPAIGN EVIDENCE</span><h2 id="work-evidence-title">Less talk.<br/><em>More impact.</em></h2></div>
        <div><p>What the work achieved, as recorded in Aiwa’s previously published case studies.</p><Link href="/work/case-studies" className="work-proof__link">EXPLORE CASE STUDIES <ArrowUpRight size={20} aria-hidden="true"/></Link></div>
      </div>
      <ul className="work-evidence__metrics">
        {chapters.map(chapter => {
          const metric = chapter.metrics[0];
          return <li key={chapter.slug} data-work-evidence={chapter.slug}>
            <Link href={"/work/" + chapter.slug}>
              <span className="work-page__eyebrow">{chapter.name}</span>
              <strong>{metric.display}</strong>
              <span className="work-evidence__label">{metric.label} · {metric.period}</span>
              <ArrowUpRight size={25} aria-hidden="true"/>
            </Link>
          </li>;
        })}
      </ul>
      <p className="work-evidence__source">Historical reported campaign results, not independently audited or guaranteed future outcomes. <a href={legacyEvidenceHref(legacyCaseSource)}>Original published source <ArrowUpRight size={14} aria-hidden="true"/></a>.</p>
    </section>
  );
}

/** The agency's own public product, not a pending client capture or a
 * fabricated interface. Reuse the Technology catalogue and image pipeline. */
export function WorkTechnology() {
  const project = technologyFlagship;
  return (
    <section className="work-page__tech-callout work-page__gutter" aria-labelledby="work-tech-title">
      <div className="work-tech__intro">
        <span className="work-page__eyebrow">DEVELOPMENT / PRODUCTS / SYSTEMS</span>
        <h2 id="work-tech-title">Beautifully<br/><em>engineered.</em></h2>
        <p>From responsive websites to software and AI-powered workflows, we bring design and engineering together to build useful digital experiences.</p>
        <Link className="work-page__contact-link" href="/portfolio/development">TECHNOLOGY PORTFOLIO <ArrowUpRight size={23} aria-hidden="true"/></Link>
      </div>
      <figure className="work-tech__feature">
        <Link className="work-tech__visual" href={"/work/" + project.slug} aria-label={"Explore " + project.name}>
          <div className="work-tech__desktop"><TechImage project={project} device="desktop" sizes="(max-width: 767px) 76vw, 40vw"/></div>
          <div className="work-tech__mobile"><TechImage project={project} device="mobile" sizes="(max-width: 767px) 24vw, 13vw"/></div>
        </Link>
        <figcaption>
          <div><span className="work-page__eyebrow">AIWA PRODUCT / PUBLIC WEBSITE CAPTURES</span><h3>{project.name}</h3><p>{project.description}</p></div>
          <Link className="work-proof__link" href={"/work/" + project.slug}>VIEW PRODUCT <ArrowUpRight size={19} aria-hidden="true"/></Link>
        </figcaption>
      </figure>
    </section>
  );
}
