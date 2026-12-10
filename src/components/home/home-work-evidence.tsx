import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getTechnologyProject, technologyMedia } from "@/lib/work/technology";
import { getWorkProject } from "@/lib/work/projects";

const projects = ["aiwa-creators","gwi","menu-minute"].map(slug => {
  const project=getTechnologyProject(slug);
  if (!project) throw new Error("Missing homepage technology project: "+slug);
  return project;
});
const evidence = ["mymo-express","casabella-oman"].map(slug => {
  const project=getWorkProject(slug);
  if (!project) throw new Error("Missing homepage editorial project: "+slug);
  return project;
});

export function HomeWorkEvidence() {
  return <section className="home-chapter home-work-proof" id="home-work-proof" data-home-chapter aria-labelledby="home-work-proof-title">
    <div className="home-chapter__top"><span>FROM CAMPAIGN TO PLATFORM</span><span>WORK / 02</span></div>
    <div className="home-chapter__head">
      <h2 id="home-work-proof-title">IDEAS YOU<br/><em>CAN USE.</em></h2>
      <p>See the experiences behind the work. Brand identity, creative communications and digital products that people can actually interact with.</p>
    </div>
    <div className="home-work-proof__grid">
      {projects.map((project,index)=><article className="home-work-proof__card" key={project.slug} data-home-reveal style={{"--i":index,"--project-color":project.accent} as React.CSSProperties}>
        <Link href={"/work/"+project.slug}>
          <div className="home-work-proof__art">
            <div className="home-work-proof__desktop"><img src={technologyMedia(project,"desktop",true)} alt={project.name+" — published desktop website capture"} width={800} height={Math.round(project.desktopHeight/2)} loading="lazy" decoding="async"/></div>
            <div className="home-work-proof__mobile"><img src={technologyMedia(project,"mobile",true)} alt="" width={320} height={Math.round(project.mobileHeight*320/560)} loading="lazy" decoding="async"/></div>
          </div>
          <div className="home-work-proof__caption"><span>{project.category}</span><h3>{project.name}</h3><p>{project.description}</p><ArrowUpRight aria-hidden="true" size={24}/></div>
        </Link>
      </article>)}
    </div>
    <div className="home-work-proof__editorial">
      {evidence.map(project=><Link href={"/work/"+project.slug} key={project.slug} data-home-reveal><div><small>DOCUMENTED SCOPE / {project.discipline}</small><strong>{project.client}</strong><p>{project.shortDescription}</p></div><ArrowUpRight size={24} aria-hidden="true"/></Link>)}
    </div>
    <div className="home-chapter__actions"><Link href="/portfolio/development" className="home-chapter__link">TECHNOLOGY PORTFOLIO <ArrowUpRight size={21} aria-hidden="true"/></Link><Link href="/work/case-studies" className="home-chapter__link">CASE STUDIES <ArrowUpRight size={21} aria-hidden="true"/></Link></div>
  </section>;
}
