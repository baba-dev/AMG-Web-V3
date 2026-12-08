import { Lightbulb, PenTool, Send } from "lucide-react";
import "./work-process.css";

const icons=[Lightbulb,PenTool,Send] as const;
const phases=[
 {number:"01",title:"THINK.",copy:"Understand the audience, the business challenge and what success should look like.",output:"Brief / research / creative direction"},
 {number:"02",title:"CREATE.",copy:"Turn the direction into a distinctive identity, campaign or functional digital experience.",output:"Concepts / design / prototypes"},
 {number:"03",title:"DELIVER.",copy:"Produce, launch and refine the work around the channels and tools it needs.",output:"Production / launch / handover"},
] as const;

/** An agency approach, not invented client-specific outcomes. */
export function WorkProcess(){
 return <section className="work-process work-page__gutter" aria-labelledby="work-process-heading">
  <h2 id="work-process-heading">NOT JUST<br/>PRETTY <em>PICTURES.</em></h2>
  <div className="work-process__bottom">
   <p>A clear process makes ambitious work practical. Here is how we take an idea from the first conversation to something people can actually use.</p>
   <ol>{phases.map(phase=><li key={phase.number} data-work-reveal>
    <span>{phase.number}</span><strong><i className="work-process__icon" aria-hidden="true">{(()=>{const Icon=icons[Number(phase.number)-1];return <Icon size={22} strokeWidth={1.8}/>;})()}</i>{phase.title}</strong><div><p>{phase.copy}</p><span className="work-process__output">{phase.output}</span></div>
   </li>)}</ol>
  </div>
 </section>;
}
