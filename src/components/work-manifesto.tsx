import { workProjects } from "@/lib/work/projects";
import { directoryCategories } from "@/lib/work/directory";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import "./work-motion.css";

export type ScrubStat = Readonly<{ label: string; to?: number; text?: string }>;

/** Scroll-scrubbed statement + stats, shared by /work and /work/clients. */
export function ScrubStatement({ eyebrow, lead, emphasis, stats, ink, gutterClass, eyebrowClass, id }: {
  eyebrow: string; lead: string; emphasis: string; stats: readonly ScrubStat[];
  ink: string; gutterClass: string; eyebrowClass: string; id: string;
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
      <div className="work-ink work-ink--manifesto" aria-hidden="true"><InkCalligraphy word={ink} variant="background"/></div>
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

export function WorkManifesto() {
  return (
    <ScrubStatement id="work-manifesto-title" ink="innovation" gutterClass="work-page__gutter" eyebrowClass="work-page__eyebrow"
      eyebrow="BEYOND THE NOISE"
      lead="We don't chase attention. We build brands, products and stories" emphasis="worth stopping for."
      stats={[
        { to: workProjects.length, label: "PROJECTS IN THIS EDIT" },
        { to: directoryCategories.length - 1, label: "DISCIPLINES" },
        { text: "MUSCAT", label: "BASED IN OMAN, MADE FOR EVERYWHERE" },
      ]}/>
  );
}
