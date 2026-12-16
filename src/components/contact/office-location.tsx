import Link from "next/link";
import { officeIdentity } from "@/lib/organization-schema";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { salesEmail, salesEmailHref, aiwaWhatsAppHref } from "@/lib/aiwa-presence";

const officeMapQuery = encodeURIComponent(officeIdentity.streetAddress+", Muscat, Oman");
const officeMapEmbed = "https://www.google.com/maps?q=" + officeMapQuery + "&z=17&output=embed";
const officeMapDirections = "https://www.google.com/maps/dir/?api=1&destination=" + officeMapQuery;

/** `standalone` is the office page; `underHero` keeps its heading levels below the page's own h1 (the hero). */
export function OfficeLocation({ standalone = false, underHero = false }: { standalone?: boolean; underHero?: boolean }) {
  const Heading = standalone && !underHero ? "h1" : "h2";
  const Subheading = standalone && !underHero ? "h2" : "h3";
  return (
    <section className="contact-office contact-pad" id="contact-office" data-contact-reveal aria-labelledby="contact-office-title">
          <div className="contact-office__eyebrows">
            <span>02 / FIND US</span><span>ONE OFFICE / MUSCAT, OMAN</span>
          </div>
          <Heading id="contact-office-title">OUR <em>HOME.</em></Heading>
          <div className="contact-office__layout">
            <div className="contact-office__map">
              <iframe
                title="Interactive Google map of Aiwa Media Group, 3711 Way, Muscat, Oman"
                src={officeMapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer"
                allowFullScreen
              />
              <div className="contact-office__map-caption">
                <span>AIWA / MUSCAT, OMAN</span>
                <a href={officeMapDirections} target="_blank" rel="noopener noreferrer">OPEN IN MAPS <ArrowUpRight size={17} aria-hidden="true" /></a>
              </div>
            </div>
            <div className="contact-office__details">
              <span className="contact-office__count">01 / 01 — OUR OFFICE</span>
              <Subheading>MUSCAT<span>.</span></Subheading>
              <p>Where our ideas begin. Reach out, come say hello, or find us in the heart of Oman.</p>
              <div className="contact-office__address">
                <span>FIND US AT</span>
                <address>{officeIdentity.streetAddress}<br />Muscat, Sultanate of Oman</address>
              </div>
              <div className="contact-office__links">
                <a href={"tel:"+officeIdentity.telephone}>{officeIdentity.displayPhone} <ArrowUpRight size={20} aria-hidden="true" /></a>
                <a href={"mailto:"+officeIdentity.infoEmail}>{officeIdentity.infoEmail.toUpperCase()} <ArrowUpRight size={20} aria-hidden="true" /></a>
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
            {standalone ? <Link href="/contact/book">BOOK A MEETING <ArrowRight size={21} aria-hidden="true" /></Link> : <Link href="/contact/office">VISIT OUR OFFICE <ArrowRight size={21} aria-hidden="true" /></Link>}
          </div>
        </section>
  );
}
