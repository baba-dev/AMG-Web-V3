import Link from "next/link";
import { WorkEnquiryLink } from "@/components/work-enquiry-link";
import { ArrowUpRight } from "lucide-react";
export function ShowcaseOutro() {
  return <section className="cs-outro cs-gutter" aria-labelledby="cs-outro-title">
    <span className="cs-label">THE DISCIPLINES BEHIND THE WORK</span>
    <div className="cs-disciplines">
      <Link href="/services/marketing">Marketing & campaigns <ArrowUpRight aria-hidden="true"/></Link>
      <Link href="/services/creative-production">Creative production <ArrowUpRight aria-hidden="true"/></Link>
      <Link href="/services/branding">Brand & communications <ArrowUpRight aria-hidden="true"/></Link>
      <Link href="/about/clients">Meet our clients <ArrowUpRight aria-hidden="true"/></Link>
    </div>
    <span className="cs-label">YOUR NEXT STORY</span><h2 id="cs-outro-title">LET’S MAKE<br/><em>IT MATTER.</em></h2>
    <WorkEnquiryLink context={{origin:"case-studies"}} placement="case-showcase" className="cs-text-link">START A PROJECT <ArrowUpRight size={22} aria-hidden="true"/></WorkEnquiryLink>
  </section>;
}
