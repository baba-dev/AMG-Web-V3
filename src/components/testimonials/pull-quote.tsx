import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Testimonial } from "@/lib/testimonials";
import "./pull-quote.css";

/** A short client statement for another page, attributed to the company and linking to the full text on /about/testimonials. */
export function PullQuote({ item }: { item: Testimonial }) {
  return (
    <aside className="tm-pull" data-pull-quote={item.id} aria-label="Client testimonial">
      <span className="tm-pull__kicker">CLIENT VOICE</span>
      <blockquote><p>{item.short ?? item.headline}</p></blockquote>
      <p className="tm-pull__who"><strong>{item.company}</strong> {item.sectorLine}</p>
      <Link href={"/about/testimonials#" + item.id}>READ THE FULL STATEMENT <ArrowUpRight size={20} aria-hidden="true" /></Link>
    </aside>
  );
}
