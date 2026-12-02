import { workProjects } from "@/lib/work/projects";
import { directoryCategories } from "@/lib/work/directory";
import { InkCalligraphy } from "@/components/development/ink-calligraphy";
import "./work-motion.css";

const lead = "We don't chase attention. We build brands, products and stories".split(" ");
const emphasis = "worth stopping for.".split(" ");
const total = lead.length + emphasis.length;
const stats = [
  { to: workProjects.length, label: "PROJECTS IN THIS EDIT" },
  { to: directoryCategories.length - 1, label: "DISCIPLINES" },
] as const;

/** Scroll-scrubbed statement + numbers derived from the live project data. */
export function WorkManifesto() {
  const word = (text: string, index: number, em = false) => (
    <span key={index} className="work-manifesto__word" style={{ "--i": index } as React.CSSProperties}>
      {em ? <em>{text}</em> : text}{" "}
    </span>
  );
  return (
    <section className="work-manifesto work-page__gutter" aria-labelledby="work-manifesto-title">
      <div className="work-ink work-ink--manifesto" aria-hidden="true"><InkCalligraphy word="innovation" variant="background"/></div>
      <span className="work-page__eyebrow">BEYOND THE NOISE</span>
      <h2 id="work-manifesto-title" className="work-manifesto__text" data-work-scrub
        style={{ "--n": total } as React.CSSProperties}>
        {lead.map((text, index) => word(text, index))}
        {emphasis.map((text, index) => word(text, lead.length + index, true))}
      </h2>
      <dl className="work-manifesto__stats">
        {stats.map((stat, index) => (
          <div key={stat.label} data-work-reveal style={{ "--reveal-i": index } as React.CSSProperties}>
            <dd><span data-count-to={stat.to}>{String(stat.to).padStart(2, "0")}</span></dd>
            <dt>{stat.label}</dt>
          </div>
        ))}
        <div data-work-reveal style={{ "--reveal-i": 2 } as React.CSSProperties}>
          <dd>MUSCAT</dd><dt>BASED IN OMAN, MADE FOR EVERYWHERE</dt>
        </div>
      </dl>
    </section>
  );
}
