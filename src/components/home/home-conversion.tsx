import Link from "next/link";
import { ArrowUpRight, CalendarDays, MessageSquare, MapPin } from "lucide-react";

const paths = [
  { title:"Start a project", copy:"Tell us what you need, what you're building and where you want to go.", href:"/contact#enquiries", icon:MessageSquare },
  { title:"Book a meeting", copy:"Make time to discuss the brief and explore the right way forward.", href:"/contact/book", icon:CalendarDays },
  { title:"Visit our office", copy:"Find our Muscat office and the information you need before visiting.", href:"/contact/office", icon:MapPin },
];

export function HomeConversion() {
  return <section className="home-chapter home-conversion" id="home-conversion" data-home-chapter aria-labelledby="home-conversion-title">
    <div className="home-chapter__top"><span>WHAT HAPPENS NEXT?</span><span>CONTACT / 04</span></div>
    <div className="home-conversion__stage">
      <div className="home-conversion__orbit" aria-hidden="true" data-home-art>
        <svg viewBox="0 0 600 600" focusable="false"><circle cx="300" cy="300" r="242" fill="none" stroke="currentColor" opacity=".3"/><circle cx="300" cy="300" r="184" fill="none" stroke="currentColor" strokeDasharray="3 12" opacity=".55"/><circle cx="300" cy="300" r="118" fill="none" stroke="currentColor" opacity=".3"/><path d="M300 58v484M58 300h484M129 129l342 342m0-342L129 471" stroke="currentColor" opacity=".24"/><path className="home-conversion__signal" d="M300 300 471 129M392 129h79v79" fill="none" stroke="currentColor" strokeWidth="28" strokeLinecap="square"/><circle cx="300" cy="300" r="22" fill="currentColor"/></svg>
      </div>
      <h2 id="home-conversion-title">BRING THE<br/><em>BIG IDEA.</em></h2>
      <p>From first brief to the next big move. Choose the way you want to start a conversation with Aiwa.</p>
    </div>
    <ul className="home-conversion__paths">
      {paths.map(({title,copy,href,icon:Icon},i)=><li key={href} data-home-reveal style={{"--i":i} as React.CSSProperties}><Link href={href}><span className="home-conversion__number">0{i+1}</span><Icon size={28} aria-hidden="true"/><div><h3>{title}</h3><p>{copy}</p></div><ArrowUpRight className="home-conversion__arrow" size={26} aria-hidden="true"/></Link></li>)}
    </ul>
  </section>;
}
