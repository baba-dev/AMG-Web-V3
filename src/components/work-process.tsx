import { ArrowDownRight, Lightbulb, PenTool, Send } from "lucide-react";
import "./work-process.css";

const icons=[Lightbulb,PenTool,Send] as const;
const phases=[
 {number:"01",title:"THINK.",copy:"Find the human insight, the business challenge and the idea worth making real."},
 {number:"02",title:"CREATE.",copy:"Shape a distinctive identity, experience or creative story around that idea."},
 {number:"03",title:"DELIVER.",copy:"Bring the work into the world through the channels and tools it needs."},
] as const;

/** An agency approach, not invented client-specific outcomes. */
export function WorkProcess(){
 return <section className="work-process work-page__gutter" data-work-scrub aria-labelledby="work-process-heading">
  <h2 id="work-process-heading" data-work-reveal>NOT JUST<br/>PRETTY <em>PICTURES.</em></h2>
  <div className="work-process__bottom">
   <p>Every project starts with a question. The interesting part is what happens when we refuse the obvious answer.</p>
   <ol>{phases.map(phase=><li key={phase.number} data-work-reveal style={{"--reveal-i":Number(phase.number)-1} as React.CSSProperties}>
    <span>{phase.number}</span><strong><i className="work-process__icon" aria-hidden="true">{(()=>{const Icon=icons[Number(phase.number)-1];return <Icon size={22} strokeWidth={1.8}/>;})()}</i>{phase.title}</strong><p>{phase.copy}</p><ArrowDownRight size={24} aria-hidden="true"/>
   </li>)}</ol>
  </div>
 </section>;
}
