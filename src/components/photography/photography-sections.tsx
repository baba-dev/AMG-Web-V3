import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { getItem, productPath } from "@/lib/shop/catalog";
import { photographyGroups, photographyProcess } from "@/lib/photography";
import { getSpecialismForRoute, getRelatedProjects } from "@/lib/specialisms";
import { SplitText } from "./split-text";
import { CropExplorer } from "./crop-explorer";

const idx = (n: number) => ({ "--reveal-i": n } as CSSProperties);
const photographyCount = photographyGroups.reduce((sum, group) => sum + group.ids.length, 0);

/** Scroll-filled statement and three facts. */
export function PhotographyManifesto() {
  const lead = "Good photography is not decoration. It decides what people trust, buy and remember. Ours looks", em = "considered, honest, yours.";
  const total = lead.split(" ").length + em.split(" ").length;
  return (
    <section className="ph-manifesto spec-pad" aria-labelledby="ph-manifesto-title">
      <span className="spec-kicker" data-ph-reveal>THE POINT OF VIEW</span>
      <h2 id="ph-manifesto-title" className="ph-manifesto__text" data-ph-scrub style={{ "--n": total } as CSSProperties}>
        {lead.split(" ").map((w, i) => <span key={i} className="ph-sw" style={{ "--i": i } as CSSProperties}>{w}{" "}</span>)}
        {em.split(" ").map((w, i) => <span key={"e" + i} className="ph-sw" style={{ "--i": lead.split(" ").length + i } as CSSProperties}><em>{w}</em>{" "}</span>)}
      </h2>
      <dl className="ph-facts">
        <div data-ph-reveal style={idx(0)}><dd>{photographyCount}</dd><dt>PHOTOGRAPHY SERVICES, FROM HEADSHOTS TO AERIALS</dt></div>
        <div data-ph-reveal style={idx(1)}><dd>3–10</dd><dt>BUSINESS DAYS PLANNED FOR EDITED SETS AFTER THE SHOOT</dt></div>
        <div data-ph-reveal style={idx(2)}><dd>MUSCAT</dd><dt>BASED IN OMAN, SHOOTING WHERE YOUR BUSINESS IS</dt></div>
      </dl>
    </section>
  );
}

/** The service index, read from the shop catalogue so names and summaries cannot drift. */
export function PhotographyIndex() {
  const offsets = photographyGroups.map((_, g) => photographyGroups.slice(0, g).reduce((sum, prev) => sum + prev.ids.length, 0));
  return (
    <section className="ph-index spec-pad" aria-labelledby="ph-index-title">
      <header className="ph-head">
        <span className="spec-kicker" data-ph-reveal>WHAT WE SHOOT</span>
        <h2 id="ph-index-title" data-ph-split><SplitText text="EVERY SUBJECT," em="SHOT WELL." /></h2>
        <p data-ph-reveal style={idx(1)}>Choose a service to see what is included and how to order, or talk to us about a shoot that mixes several.</p>
      </header>
      {photographyGroups.map((group, g) => (
        <div key={group.id} className="ph-group" data-ph-reveal>
          <div className="ph-group__head"><h3>{group.name}</h3><p>{group.blurb}</p></div>
          <ul>
            {group.ids.map((id, k) => {
              const item = getItem(id);
              if (!item) throw new Error("Unknown photography catalogue item " + id);
              return (
                <li key={id}>
                  <Link href={productPath(item)}>
                    <span className="ph-row__n">{String(offsets[g] + k + 1).padStart(2, "0")}</span>
                    <span className="ph-row__t">{item.title}</span>
                    <span className="ph-row__s">{item.summary}</span>
                    <ArrowUpRight size={22} aria-hidden="true" className="ph-row__a" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** One scene, five crops. */
export function PhotographyFormats() {
  return (
    <section className="ph-formats spec-pad" aria-labelledby="ph-formats-title">
      <header className="ph-head">
        <span className="spec-kicker" data-ph-reveal>ONE SHOOT, EVERY FORMAT</span>
        <h2 id="ph-formats-title" data-ph-split><SplitText text="SHOT FOR THE CROP" em="BEFORE IT IS CROPPED." /></h2>
        <p data-ph-reveal style={idx(1)}>A website hero, a vertical story and a printed brochure ask different things of the same picture. We frame for all of them on the day, so nothing important is lost later. Pick a format.</p>
      </header>
      <div data-ph-reveal style={idx(2)}><CropExplorer /></div>
      <p className="ph-note" data-ph-reveal>Illustration: original studio scene created for this page, not client work.</p>
    </section>
  );
}

/** Four stages with a rule that draws down the list. */
export function PhotographyProcess() {
  return (
    <section className="ph-process spec-pad" aria-labelledby="ph-process-title">
      <header className="ph-head">
        <span className="spec-kicker" data-ph-reveal>HOW A SHOOT RUNS</span>
        <h2 id="ph-process-title" data-ph-split><SplitText text="FROM BRIEF" em="TO FINAL FRAME." /></h2>
      </header>
      <ol data-ph-rule>
        {photographyProcess.map((step, i) => (
          <li key={step.name} data-ph-reveal style={idx(0)}>
            <span className="ph-step__n">{String(i + 1).padStart(2, "0")}</span>
            <h3>{step.name}</h3>
            <p>{step.copy}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The one documented photography record. No invented clients or outcomes. */
export function PhotographyProof() {
  const service = getSpecialismForRoute("creative-production");
  const projects = service ? getRelatedProjects(service) : [];
  return (
    <section className="ph-proof spec-pad" aria-labelledby="ph-proof-title">
      <header className="ph-head">
        <span className="spec-kicker" data-ph-reveal>IN PRACTICE</span>
        <h2 id="ph-proof-title" data-ph-split><SplitText text="SEE IT" em="AT WORK." /></h2>
        <p data-ph-reveal style={idx(1)}>AquaPetro is documented in Aiwa&rsquo;s portfolio for an industrial and laboratory photo shoot alongside video and event coverage.</p>
      </header>
      <div className="ph-proof__list">
        {projects.map(project => (
          <Link key={project.slug} href={"/work/" + project.slug} className="ph-proof__card" data-ph-reveal>
            <div className="ph-proof__art" data-ph-drift>
              <Image src={project.artwork} alt={project.alt} width={960} height={740} unoptimized loading="lazy" sizes="(max-width:767px) 100vw, 50vw" />
              <span>ORIGINAL CONCEPTUAL ART</span>
            </div>
            <div className="ph-proof__info"><strong>{project.client}</strong><p>{project.title}</p><span>{project.discipline}<ArrowUpRight size={20} aria-hidden="true" /></span></div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function PhotographyFinale() {
  return (
    <section className="ph-finale spec-pad" aria-labelledby="ph-finale-title">
      <span className="spec-kicker" data-ph-reveal>LET&rsquo;S MAKE SOMETHING WORTH LOOKING AT.</span>
      <h2 id="ph-finale-title" data-ph-split><SplitText text="READY WHEN" em="THE LIGHT IS." /></h2>
      <p data-ph-reveal style={idx(1)}>Tell us what the pictures are for and where they will live. We will come back with a plan, a quote and a shoot date.</p>
      <div className="ph-finale__actions" data-ph-reveal style={idx(2)}>
        <Link href="/contact#enquiries" className="ph-btn">START A CONVERSATION <ArrowUpRight size={24} aria-hidden="true" /></Link>
        <Link href="/contact/book" className="ph-btn ph-btn--ghost">BOOK A MEETING</Link>
      </div>
    </section>
  );
}
