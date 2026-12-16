import { Fingerprint, Megaphone, Code2 } from "lucide-react";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import "./work-motion.css";

export type ScrubStat = Readonly<{ label: string; to?: number; text?: string }>;

/** Scroll-scrubbed statement + stats, shared by /work and /work/clients. */
export function ScrubStatement({ eyebrow, lead, emphasis, stats, ink, gutterClass, eyebrowClass, id }: {
  eyebrow: string; lead: string; emphasis: string; stats: readonly ScrubStat[];
  ink?: string; gutterClass: string; eyebrowClass: string; id: string;
}) {
  const leadWords = lead.split(" ");
  const emWords = emphasis.split(" ");
  const total = leadWords.length + emWords.length;
  const word = (text: string, index: number, em = false) => (
    <span key={index} className="work-manifesto__word" style={{ "--i": index } as React.CSSProperties}>
      {em ? <em>{text}</em> : text}{" "}
    </span>
  );
  return (
    <section className={"work-manifesto " + gutterClass} aria-labelledby={id}>
      {ink && <div className="work-ink work-ink--manifesto" aria-hidden="true"><InkCalligraphy word={ink} variant="background"/></div>}
      <span className={eyebrowClass}>{eyebrow}</span>
      <h2 id={id} className="work-manifesto__text" data-work-scrub style={{ "--n": total } as React.CSSProperties}>
        {leadWords.map((text, index) => word(text, index))}
        {emWords.map((text, index) => word(text, leadWords.length + index, true))}
      </h2>
      <dl className="work-manifesto__stats">
        {stats.map((stat, index) => (
          <div key={stat.label} data-work-reveal style={{ "--reveal-i": index } as React.CSSProperties}>
            <dd>{stat.to === undefined ? stat.text : <span data-count-to={stat.to}>{String(stat.to).padStart(2, "0")}</span>}</dd>
            <dt>{stat.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

const pillars = [
  { title:"Identity.", Icon:Fingerprint, copy:"Brand strategy, visual identity and design systems that make a business recognizable." },
  { title:"Attention.", Icon:Megaphone, copy:"Campaigns, content, production and experiences designed to give people a reason to pay attention." },
  { title:"Experience.", Icon:Code2, copy:"Websites, software and digital systems that connect a good idea with the way a business works." },
] as const;

/** A compact, readable capabilities chapter; shared ScrubStatement is unchanged. */
export function WorkManifesto() {
  return <section className="work-capabilities work-page__gutter" aria-labelledby="work-manifesto-title">
    <div className="work-capabilities__intro">
      <div><span className="work-page__eyebrow">BEYOND THE NOISE</span><h2 id="work-manifesto-title">Good-looking is good.<br/><em>Making a difference is better.</em></h2></div>
      <p>Ideas, craft and engineering belong together. We shape the identity, create the attention and build the experience behind it.</p>
    </div>
    <ul className="work-capabilities__list">
      {pillars.map(({title,Icon,copy})=><li key={title}><Icon size={26} strokeWidth={1.6} aria-hidden="true"/><h3>{title}</h3><p>{copy}</p></li>)}
    </ul>
  </section>;
}
