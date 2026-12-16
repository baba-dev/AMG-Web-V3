import { FilmEquipment } from "./film-equipment";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Specialism } from "@/lib/specialisms";
import "./film-motion.css";

const shots = [
  ["Wide", "Set the scene with the coastline and the fading light."],
  ["Medium", "Bring the boat forward and let the shore frame the sail."],
  ["Close", "Isolate the curve of the sail against the sun."],
] as const;

export function FilmMotion({ service, hero = false }: { service: Specialism; hero?: boolean }) {
  return (
    <article id="film-motion" className="fm spec-pad">
      <header className="fm-intro">
        <div>
          <Link className="fm-link" href="/services">← All services</Link>
          {hero?<h2>Frame <em>the shot</em></h2>:<h1 id="specialism-heading">Film &amp;{" "}<br/><em>Motion</em></h1>}
          <p>{service.lead}</p>
          <Link className="fm-link" href="/contact#enquiries">Brief us <ArrowUpRight aria-hidden="true"/></Link>
        </div>
        <fieldset className="fm-study">
          <legend>Framing study / Choose a shot</legend>
          {shots.map(([name], i) => (
            <label key={name}>
              <input type="radio" name="framing" value={name} defaultChecked={i===0}/>
              {name}
            </label>
          ))}
          <div className="fm-screen">
            <Image src={service.art} alt={service.alt} width={1200} height={900} priority unoptimized/>
          </div>
          <div className="fm-notes">
            {shots.map(([name, note]) => <p key={name}>{note}</p>)}
          </div>
        </fieldset>
      </header>
      <section className="fm-row">
        <h2>What we<br/><em>make</em></h2>
        <div>{service.capabilities.map(({name,copy}, i) => (
          <div key={name} className="fm-cut">
            <span aria-hidden="true">0{i+1}</span>
            <div><h3>{name}</h3><p>{copy}</p></div>
          </div>
        ))}</div>
      </section>
      <section className="fm-process">
        <h2>From script <em>to screen</em></h2>
        <ol>{service.approach.map(({name,copy}, i) => (
          <li key={name}>
            <svg viewBox="0 0 240 56" fill="none" stroke="currentColor" aria-hidden="true">
              {i===0 ? [0,82,164].map(x=><rect key={x} x={x+1} y="6" width="74" height="44"/>) :
               i===1 ? [8,16,24].map(r=><circle key={r} cx="120" cy="28" r={r}/>) :
               Array.from({length:60},(_,j)=>{
                 const h=3+Math.abs(Math.sin(j*.39)*Math.cos(j*.14))*23;
                 return <path key={j} d={`M${j*4+2} ${28-h}v${2*h}`}/>;
               })}
            </svg>
            <h3>{name}</h3><p>{copy}</p>
          </li>
        ))}</ol>
      </section>
      <FilmEquipment/>
      <section className="fm-row">
        <h2>{service.question}</h2>
        <div><p>{service.answer}</p>
          <Link className="fm-link" href="/contact#enquiries">Start a conversation <ArrowUpRight aria-hidden="true"/></Link>
        </div>
      </section>
    </article>
  );
}
