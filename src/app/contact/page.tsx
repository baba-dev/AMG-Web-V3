import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import { websiteEnquiryMailto } from "@/lib/aiwa-presence";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { ContactProjectPrimary, ContactProjectContext } from "@/components/contact-project-context";
import { EnquiryForm } from "@/components/contact/enquiry-form";
import { ContactEnquiries } from "@/components/contact-enquiries";
import { ContactHeroV2 } from "@/components/contact/contact-hero-v2";
import { ContactMotion } from "@/components/contact-motion";
import { OfficeLocation } from "@/components/contact/office-location";
import "@/components/aiwa-polish.css";
import "./contact-page.css";

export const metadata: Metadata = pageMetadata("/contact", {
  title: "Contact Aiwa | Let's Make Some Noise | Aiwa Media Group",
  description: "Start a project, collaborate or visit Aiwa Media Group in Muscat, Oman. Reach our team for creative, digital, production and technology enquiries.",

  openGraph: {
    title: "Say Hello — Aiwa Media Group",
    description: "Something to say? We'd love to hear it. Start a conversation with Aiwa Media Group in Muscat, Oman.",
    type: "website",
  },
});

export default function AiwaContactPage() {
  return (
    <div className="aiwa-site contact-page" data-contact-page>
      <AiwaInnerHeader />
      <ContactMotion />
      <main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Contact","/contact"]])}/>
        <ContactHeroV2 />

        <section className="contact-intro contact-pad" id="enquiries" data-contact-reveal aria-labelledby="contact-intro-title">
          <div className="contact-intro__top"><span>01 / START HERE</span><span>GOOD CONVERSATIONS LEAD TO GREAT THINGS</span></div>
          <div className="contact-intro__grid">
            <h2 id="contact-intro-title">GOT AN<br /><em>IDEA?</em></h2>
            <div className="contact-intro__aside">
              <p>A new brand. A brave campaign. Something ambitious in digital, production or technology. Whatever it is, we&apos;d love to hear about it.</p>
              <ContactProjectPrimary />
              <Link href="/contact/book" className="contact-intro__secondary">BOOK A MEETING <ArrowRight size={27} strokeWidth={1.5} aria-hidden="true" /></Link>
            </div>
          </div>
          <ContactProjectContext />
          <ContactEnquiries />
          <EnquiryForm />
        </section>

        <OfficeLocation />

        <section className="contact-outro contact-pad" data-contact-reveal aria-labelledby="contact-outro-title">
          <span>STILL HERE? WE LIKE YOUR ENERGY.</span>
          <h2 id="contact-outro-title">MAKE<br /><em>IT HAPPEN.</em></h2>
          <a href={websiteEnquiryMailto + "&subject=Hello%20Aiwa"}>
            SAY HELLO <ArrowUpRight size={30} aria-hidden="true" />
          </a>
        </section>
      </main>
    </div>
  );
}
