import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { clients, clientLogo } from "@/lib/client-directory";
import { technologyProjects } from "@/lib/work/technology";
import { serviceSlugs } from "@/lib/routes";

// Count the published records, not total historic engagements or campaign outcomes.
const facts = [
  { value: serviceSlugs.length, label: "Specialisms", href: "/services" },
  { value: clients.length, label: "Published client profiles", href: "/about/clients" },
  { value: technologyProjects.length, label: "Technology project captures", href: "/portfolio/development" },
];

const selected = clients.filter(client => ["aquapetro-chemicals","best-appliances","genetco","global-wealth-investments","caesars-confectionery","fundoo-toys","flydestini","dk-furnishing"].includes(client.id));

export function HomeCredibility() {
  return <section className="home-chapter home-proof" id="home-proof" data-home-chapter aria-labelledby="home-proof-title">
    <div className="home-chapter__top"><span>THE COMPANY WE KEEP</span><span>PROOF / 01</span></div>
    <div className="home-chapter__head">
      <h2 id="home-proof-title">GOOD WORK.<br/><em>REAL NAMES.</em></h2>
      <p>Different industries, different challenges. Explore the brands in our published client directory and the work we can show.</p>
    </div>
    <div className="home-proof__facts">
      {facts.map((fact,index)=><Link key={fact.href} href={fact.href} className="home-proof__fact" data-home-reveal style={{"--i":index} as React.CSSProperties}>
        <strong>{String(fact.value).padStart(2,"0")}</strong><span>{fact.label}</span><ArrowUpRight aria-hidden="true" size={24}/>
      </Link>)}
    </div>
    <ul className="home-proof__logos" aria-label="Selected published client identities">
      {selected.map((client,index)=><li key={client.id} data-home-reveal style={{"--i":index} as React.CSSProperties}>
        <Link href="/about/clients" aria-label={client.name+" — view client directory"}><img src={clientLogo(client,300)} alt={client.name} width={300} height={300} loading="lazy" decoding="async"/></Link>
      </li>)}
    </ul>
    <p className="home-chapter__note">Counts refer to the current published website records; logo inclusion does not imply an ongoing engagement.</p>
    <Link href="/about/clients" className="home-chapter__link">EXPLORE OUR CLIENTS <ArrowUpRight size={22} aria-hidden="true"/></Link>
  </section>;
}
