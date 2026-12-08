"use client";
import { useState } from "react";
import { sectors, testimonials, type SectorId } from "@/lib/testimonials";
import { TestimonialCard } from "./testimonial-card";

/** All statements with a sector filter. The server renders every card visible, so without JavaScript nothing is hidden. */
export function TestimonialGrid() {
  const [sector, setSector] = useState<SectorId | "all">("all");
  const shown = testimonials.filter(t => sector === "all" || t.sector === sector).length;
  const options: { id: SectorId | "all"; label: string }[] = [{ id: "all", label: "All" }, ...sectors.map(s => ({ id: s.id, label: s.label }))];
  return (
    <section id="all-testimonials" className="tm-grid-section spec-pad" aria-labelledby="tm-all-heading">
      <span className="spec-kicker">ALL STATEMENTS</span>
      <h2 id="tm-all-heading">What clients say.</h2>
      <div className="tm-filter" role="group" aria-label="Filter by sector">
        {options.map(o => <button key={o.id} type="button" aria-pressed={sector === o.id} onClick={() => setSector(o.id)}>{o.label}</button>)}
      </div>
      <p className="tm-filter__status" role="status" aria-live="polite">Showing {shown} of {testimonials.length}</p>
      <div className="tm-grid">
        {testimonials.map(t => <TestimonialCard key={t.id} item={t} hidden={sector !== "all" && t.sector !== sector} />)}
      </div>
    </section>
  );
}
