import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ContextLink } from "@/lib/context-navigation";
import "./context-navigation.css";

/** A compact editorial directory: no competing sales poster or invented project evidence. */
export function ContextNavigation({ links, trail }: { links: readonly ContextLink[]; trail: readonly ContextLink[] }) {
  return <section className="aiwa-context-nav" data-context-navigation aria-label="Continue exploring Aiwa">
    <nav aria-label="Breadcrumb"><ol className="aiwa-context-nav__trail">
      {trail.map((item, i) => <li key={item.href}>{i === trail.length - 1
        ? <span aria-current="page">{item.label}</span>
        : <Link href={item.href}>{item.label}</Link>}</li>)}
    </ol></nav>
    <nav aria-label="Related destinations">
      <h2>Continue exploring.</h2>
      <ul>{links.map(item => <li key={item.href}><Link href={item.href}>{item.label}<ArrowUpRight size={19} aria-hidden="true"/></Link></li>)}</ul>
    </nav>
  </section>;
}
