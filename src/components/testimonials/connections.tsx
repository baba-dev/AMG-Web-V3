import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { sectors } from "@/lib/testimonials";

/** One onward link per sector: where to see the work behind the statements. */
export function Connections() {
  return (
    <section id="connections" className="tm-connect spec-pad" aria-labelledby="tm-connect-heading">
      <span className="spec-kicker">SEE THE WORK</span>
      <h2 id="tm-connect-heading">Where this connects.</h2>
      <ul>
        {sectors.map(s => (
          <li key={s.id} data-reveal="">
            <h3>{s.label}</h3>
            <p>{s.line}</p>
            <Link href={s.href}>{s.cta} <ArrowUpRight size={20} aria-hidden="true" /></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
