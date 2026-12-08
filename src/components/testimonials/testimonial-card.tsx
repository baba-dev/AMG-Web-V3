import type { Testimonial } from "@/lib/testimonials";

/** One published statement. Static markup: identical with or without JavaScript; the filter only toggles `hidden`. */
export function TestimonialCard({ item, hidden }: { item: Testimonial; hidden?: boolean }) {
  const meta = [item.sectorLine, item.period].filter(Boolean).join(" · ");
  return (
    <article id={item.id} className="tm-card" data-testimonial={item.id} data-sector={item.sector} hidden={hidden || undefined}>
      <p className="tm-card__meta">{meta}</p>
      <h3>{item.company}</h3>
      <p className="tm-card__headline">{item.headline}</p>
      <blockquote><p>{item.body}</p></blockquote>
      {item.event && <p className="tm-card__event">{item.event.dates} · {item.event.show} · {item.event.venue}</p>}
    </article>
  );
}
