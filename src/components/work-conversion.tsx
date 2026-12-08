import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { enquiryInterests } from "@/lib/work/enquiry";
import { WorkEnquiryLink } from "./work-enquiry-link";

export function WorkConversion() {
  return <section className="work-page__outro work-conversion work-page__gutter" aria-labelledby="work-outro-title">
    <span className="work-page__eyebrow">YOUR NEXT BRIEF</span>
    <div className="work-conversion__intro">
      <h2 id="work-outro-title">YOUR BRAND.<br/><em>OUR NEXT STORY.</em></h2>
      <div><p>Whether you have a detailed brief or just the beginning of an idea, tell us what you want to achieve. We’ll connect you with the right people at Aiwa.</p>
      <WorkEnquiryLink context={{origin:"work"}} placement="work-closing" className="work-page__contact-link">START A PROJECT <ArrowUpRight size={24} aria-hidden="true"/></WorkEnquiryLink></div>
    </div>
    <ul className="work-conversion__interests" aria-label="Start a project by area of interest">
      {enquiryInterests.map(interest=><li key={interest.id}>
        <WorkEnquiryLink context={{origin:"work",interest:interest.id}} placement="work-interest">
          <div><strong>{interest.label}</strong><p>{interest.description}</p></div><ArrowUpRight size={20} aria-hidden="true"/>
        </WorkEnquiryLink>
      </li>)}
    </ul>
    <Link className="work-proof__link" href="/about/clients">EXPLORE THE CLIENT DIRECTORY <ArrowUpRight size={18} aria-hidden="true"/></Link>
  </section>;
}
