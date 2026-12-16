import Link from "next/link";
import { ArrowDown, ArrowUpRight, Braces, MessagesSquare, Aperture, PenTool, Megaphone } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema, webPageSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import { iaRoutes as r } from "@/lib/routes";
import { TeamMotion } from "./motion";
import "@/components/aiwa-polish.css";
import "./team.css";

export const metadata = pageMetadata(r.team, {
  title: "Our Team | Aiwa Media Group",
  description: "Meet Imaad Khan, Abeer Sayed and the people behind sales, social media, film, design and software at Aiwa Media Group in Muscat, Oman.",
});

const staff = [
  { name: "Sameer S.", role: "SDE-II, DevOps", email: "sameer@aiwamediagroup.com", Icon: Braces },
  { name: "Mehmoud", role: "Sales", email: "mehmoud@aiwamediagroup.com", Icon: MessagesSquare },
  { name: "Awais", role: "Creatives (Video)", email: "awais@aiwamediagroup.com", Icon: Aperture },
  { name: "Talha", role: "Creatives (Design)", email: "talha@aiwamediagroup.com", Icon: PenTool },
  { name: "Neha", role: "Campaigns (Social Media)", email: "neha@aiwamediagroup.com", Icon: Megaphone },
];

const leaders = [
  { name: "Imaad Khan", initials: "IK", title: "Chief Executive Officer", role: "CEO" },
  { name: "Abeer Sayed", initials: "AS", title: "Chief Financial Officer", role: "CFO" },
];

function Sculpture() {
  return <div className="crew-art" aria-hidden="true">
    <svg viewBox="-100 -100 200 200" fill="none">
      <defs>
        <linearGradient id="crew-foil" x2="1" y2=".7">
          <stop stopColor="#482023"/><stop offset=".28" stopColor="#ff5429"/>
          <stop offset=".55" stopColor="#ffdcca"/><stop offset=".65" stopColor="#ff7b4e"/>
          <stop offset="1" stopColor="#b52f10"/>
        </linearGradient>
      </defs>
      {Array.from({length:6}, (_,i) =>
        <path key={i} transform={`rotate(${i*60})`} fill="url(#crew-foil)" fillRule="evenodd"
          d="M0 -11 C-68 -20 -44 -98 -6 -96 Q51 -91 0 -11 Z M-7 -30 Q17 -83 -7 -81 C-31 -77 -38 -44 -7 -30Z"/>)}
    </svg>
    <div className="crew-gl"/>
  </div>;
}

export default function TeamPage() {
  return <div className="aiwa-site crew">
    <AiwaInnerHeader/>
    <main id="main-content">
      <SearchJsonLd data={breadcrumbSchema([["Home",r.home],["About",r.about],["Our team",r.team]])}/>
      <SearchJsonLd data={webPageSchema(r.team,"AboutPage",String(metadata.title),String(metadata.description))}/>
      <TeamMotion/>
      <section className="crew-hero">
        <div>
          <p className="crew-label">Aiwa Media Group &nbsp; / &nbsp; Muscat, Oman</p>
          <h1>Meet the<br/><em>team.</em></h1>
          <p className="crew-intro">A first conversation, a rough cut, a line of code. Meet the people who bring it all together at Aiwa.</p>
        </div>
        <Sculpture/>
      </section>
      <nav aria-label="On this page">
        {["Leadership","Team","Working at Aiwa"].map((label,i)=>
          <a key={label} href={["#leadership","#people","#studio"][i]}><span>0{i+1}</span>{label}<ArrowDown aria-hidden="true" size={18}/></a>)}
      </nav>
      <section id="leadership">
        <h2 data-enter>Leadership</h2>
        <div className="crew-pair">
          {leaders.map(({name,initials,title,role},i)=>
            <article key={role} data-enter>
              <div className="crew-print" aria-hidden="true">
                <svg viewBox="-300 -180 600 360" fill="none" stroke="currentColor" strokeWidth="2">
                  <g>{Array.from({length:42},(_,j)=> i
                    ? <rect key={j} x="-205" y="-155" width="410" height="310" rx="44" transform={`rotate(${j*3}) scale(${1+j*.015})`}/>
                    : <ellipse key={j} rx="290" ry="118" transform={`rotate(${j*4.28})`}/>)}</g>
                </svg>
                <strong>{initials}</strong>
              </div>
              <div className="crew-name"><h3>{name}</h3><b>{role}</b></div>
              <p>{title}</p>
            </article>)}
        </div>
      </section>
      <section id="people">
        <h2 data-enter>The team</h2>
        {staff.map(({name,role,email,Icon})=>
          <a data-enter key={email} className="crew-person" href={`mailto:${email}`}>
            <Icon aria-hidden="true"/><h3>{name}</h3><span>{role}</span><u>{email}</u><ArrowUpRight aria-hidden="true"/>
          </a>)}
      </section>
      <section id="studio">
        <h2 data-enter>Working<br/><em>at Aiwa.</em></h2>
        <div>
          <article data-enter><h3>Bring the rough cut.</h3><p>A sketch on a call. Ten seconds of footage. A page with one working button. Show it while there’s still room for someone else to make it better.</p></article>
          <article data-enter><h3>Borrow another pair of eyes.</h3><p>Ask sales what the customer actually said. Ask a designer where the eye goes first. Give a developer the storyboard before the shoot. The best question often comes from outside your craft.</p></article>
          <article data-enter><h3>Take it out of the studio.</h3><p>Watch the film with the sound off. Read the poster from across the street. Try the booking form on a phone in the sun. That’s where the little decisions show up.</p></article>
          <Link href={r.contact}>Introduce yourself <ArrowUpRight aria-hidden="true"/></Link>
        </div>
      </section>
    </main>
  </div>;
}
