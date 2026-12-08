import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { ContactEnquiries } from "@/components/contact-enquiries";
import { ContactHeroV2 } from "@/components/contact/contact-hero-v2";
import { ContactMotion } from "@/components/contact-motion";
import { salesEmail, salesEmailHref, aiwaWhatsAppHref } from "@/lib/aiwa-presence";
import "@/components/aiwa-polish.css";
import "./contact-page.css";

const officeMapQuery = encodeURIComponent("HGRW+VMV, 3711 Way, Muscat, Oman");
const officeMapEmbed = "https://www.google.com/maps?q=" + officeMapQuery + "&z=17&output=embed";
const officeMapDirections = "https://www.google.com/maps/dir/?api=1&destination=" + officeMapQuery;

export const metadata: Metadata = {
  title: "Contact Aiwa | Let's Make Some Noise | Aiwa Media Group",
  description: "Start a project, collaborate or visit Aiwa Media Group in Muscat, Oman. Reach our team for creative, digital, production and technology enquiries.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Say Hello — Aiwa Media Group",
    description: "Something to say? We'd love to hear it. Start a conversation with Aiwa Media Group in Muscat, Oman.",
    type: "website",
  },
};

export default function AiwaContactPage() {
  return (
    <div className="aiwa-site contact-page" data-contact-page>
      <AiwaInnerHeader />
      <ContactMotion />
      <main id="main-content">
        <ContactHeroV2 />

        <section className="contact-intro contact-pad" id="enquiries" data-contact-reveal aria-labelledby="contact-intro-title">
          <div className="contact-intro__top"><span>01 / START HERE</span><span>GOOD CONVERSATIONS LEAD TO GREAT THINGS</span></div>
          <div className="contact-intro__grid">
            <h2 id="contact-intro-title">GOT AN<br /><em>IDEA?</em></h2>
            <div className="contact-intro__aside">
              <p>A new brand. A brave campaign. Something ambitious in digital, production or technology. Whatever it is, we&apos;d love to hear about it.</p>
              <a href={`${salesEmailHref}?subject=New%20project%20enquiry%20for%20Aiwa`}
                className="contact-intro__primary">LET&apos;S TALK <ArrowUpRight size={27} strokeWidth={1.5} aria-hidden="true" /></a>
              <Link href="/book" className="contact-intro__primary contact-intro__secondary">BOOK A MEETING <ArrowRight size={27} strokeWidth={1.5} aria-hidden="true" /></Link>
            </div>
          </div>
          <ContactEnquiries />
        </section>

        <section className="contact-office contact-pad" id="contact-office" data-contact-reveal aria-labelledby="contact-office-title">
          <div className="contact-office__eyebrows">
            <span>02 / FIND US</span><span>ONE OFFICE / MUSCAT, OMAN</span>
          </div>
          <h2 id="contact-office-title">OUR <em>HOME.</em></h2>
          <div className="contact-office__layout">
            <div className="contact-office__map">
              <iframe
                title="Interactive Google map of Aiwa Media Group, 3711 Way, Muscat, Oman"
                src={officeMapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="contact-office__map-caption">
                <span>AIWA / MUSCAT, OMAN</span>
                <a href={officeMapDirections} target="_blank" rel="noopener noreferrer">OPEN IN MAPS <ArrowUpRight size={17} aria-hidden="true" /></a>
              </div>
            </div>
            <div className="contact-office__details">
              <span className="contact-office__count">01 / 01 — OUR OFFICE</span>
              <h3>MUSCAT<span>.</span></h3>
              <p>Where our ideas begin. Reach out, come say hello, or find us in the heart of Oman.</p>
              <div className="contact-office__address">
                <span>FIND US AT</span>
                <address>HGRW+VMV, 3711 Way<br />Muscat, Sultanate of Oman</address>
              </div>
              <div className="contact-office__links">
                <a href="tel:+96896138461">+968 9613 8461 <ArrowUpRight size={20} aria-hidden="true" /></a>
                <a href="mailto:info@aiwamediagroup.com">INFO@AIWAMEDIAGROUP.COM <ArrowUpRight size={20} aria-hidden="true" /></a>
                <a href={salesEmailHref}>{salesEmail.toUpperCase()} <ArrowUpRight size={20} aria-hidden="true" /></a>
                <a href={aiwaWhatsAppHref} target="_blank" rel="noopener noreferrer"
                  aria-label="Chat with Aiwa on WhatsApp (opens in a new tab)">
                  WHATSAPP US <ArrowUpRight size={20} aria-hidden="true" />
                </a>
                <a href={officeMapDirections}
                  target="_blank" rel="noopener noreferrer">GET DIRECTIONS <ArrowUpRight size={20} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
          <div className="contact-office__bottom">
            <span>THE WORLD OF AIWA / MUSCAT</span>
            <Link href="/work">EXPLORE OUR WORK <ArrowRight size={21} aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="contact-outro contact-pad" data-contact-reveal aria-labelledby="contact-outro-title">
          <span>STILL HERE? WE LIKE YOUR ENERGY.</span>
          <h2 id="contact-outro-title">MAKE<br /><em>IT HAPPEN.</em></h2>
          <a href="mailto:info@aiwamediagroup.com?subject=Hello%20Aiwa">
            SAY HELLO <ArrowUpRight size={30} aria-hidden="true" />
          </a>
        </section>
      </main>
    </div>
  );
}
