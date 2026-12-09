import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import "@/components/aiwa-polish.css";
import "../legal.css";

export const metadata: Metadata = pageMetadata("/legal/privacy", {
  title: "Website Privacy Notes | Aiwa Media Group",
  description: "Aiwa Media Group's current website-specific privacy and external service notes.",
});

export default function PrivacyNotes() {
  return (
    <div className="aiwa-site aiwa-legal-page">
      <AiwaInnerHeader />
      <main className="aiwa-legal" id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Legal","/legal"],["Privacy","/legal/privacy"]])}/>
      <article className="aiwa-legal__main">
        <Link href="/" className="aiwa-legal__back">← BACK TO THE SITE</Link>
        <span className="aiwa-legal__date">WEBSITE INFORMATION / 10 DEC 2026</span>
        <h1>PRIVACY NOTES.</h1>
        <p>These notes describe the Aiwa Media Group website, including enquiries, meeting requests, online orders and the service briefs you submit. External platforms have their own privacy notices.</p>
        <h2>THE WEBSITE ITSELF</h2>
        <p>This portfolio has no visitor accounts. When an online enquiry form is enabled and you submit it, the website sends the information you provide to Aiwa through Cloudflare Pages Functions, validates the request with Cloudflare Turnstile and anti-abuse limits, stores an accepted submission in a durable Cloudflare D1 delivery queue, and emails the relevant team and a private acknowledgement through our own mail server. Direct email links instead open your own mail application. The shop processes orders separately, as described below.</p>
        <h2>BOOKING A MEETING</h2>
        <p>The Book a Meeting page prepares a request, not a confirmed appointment. Where online submissions are available, the form sends your selected representative, requested day and Muscat time, your name, email and any optional details you enter to our protected enquiry endpoint. Alternatively, you may open a draft in your own email app, where nothing is sent until you press send. Your selected representative, day and time may be kept in the current browser tab to make a refresh easier; your name and contact details are not stored in that booking-draft browser storage.</p>
        <h2>ENQUIRY DELIVERY AND RETENTION</h2>
        <p>Accepted enquiry details are used to process your request and deliver the corresponding transactional emails. Successfully delivered message content is cleared from the queue; necessary delivery metadata and unsuccessfully delivered items follow the current queue retention and diagnostic rules. The scheduled queue maintenance is designed to remove fully delivered records after 30 days and clear exhausted payloads older than 30 days. This does not delete copies in staff mailboxes. Security and rate-limit data are handled to prevent abuse. Email replies are managed through approved human mailboxes. We do not place tracking pixels in transactional emails.</p>
        <h2>SHOP ORDERS AND PAYMENTS</h2>
        <p>When you buy from the shop we record your name, email address,
          phone number, any note you add, the brief you send after paying, the items ordered and the payment
          reference, so our team can carry out the order and email you a
          receipt. Your basket is kept only in your browser&apos;s local storage.
          You pay on Paymob&apos;s payment page: card details are entered there
          and never reach this website. Paymob handles them under its own
          notices. Order records are stored in Cloudflare D1 to fulfil, support and account for your order, including payment status, tax and receipt information. Do not enter passwords, card details, identity documents or sensitive personal information in a service brief. A private intake link permits access to your order brief; keep that link confidential.</p>
        <h2>THEME PREFERENCE</h2>
        <p>The light/dark theme control may save your preferred appearance in
          your browser&apos;s local storage so it can be restored when you return.</p>
        <h2>THIRD-PARTY CONTENT AND CONNECTIONS</h2>
        <p>Cloudflare provides hosting, D1 storage, security and Turnstile verification, which may process connection and browser information. Aiwa uses its authenticated mail server at aiwamail.com for transactional messages. Paymob processes payments on its hosted checkout; Aiwa receives payment references and status rather than card numbers.</p>
        <p>The office page embeds Google Maps, which may receive connection and device information when the map loads. The full-film player can load a YouTube privacy-enhanced embed after you open it. WhatsApp, social media and other external links take you to services that handle data under their own notices. Browser preferences and the basket are stored locally; clearing site data removes these local settings. The website emits local enquiry-intent events containing route, service or project identifiers, not your form details. This event code does not itself transmit data to an analytics provider. Search-engine verification and product feeds are not visitor analytics. Cloudflare hosting and security services may process visit and connection information.</p>
        <h2>RETENTION AND DATA SHARING</h2>
        <p>We use information to respond to requests, arrange meetings, perform services, prevent abuse, resolve disputes and meet applicable accounting and legal obligations. Information should be kept only while needed for those purposes or while a legal obligation or active dispute requires retention. Staff mailboxes, service records and payment providers have separate retention processes. Service providers may process information outside Oman; applicable safeguards and transfer requirements must be observed.</p>
        <h2>YOUR PRIVACY RIGHTS</h2>
        <p>Under applicable Omani personal data protection law, you may ask to access or obtain a copy of your personal data, correct it, request deletion, withdraw consent where processing relies on consent, and object to automated decisions and request human review. Some requests may be limited by legal obligations or ongoing disputes. We may need to verify your identity securely before responding. You may also raise a complaint with Oman&apos;s Ministry of Transport, Communications and Information Technology.</p>
        <h2>QUESTIONS OR REQUESTS</h2>
        <p>For privacy enquiries, contact Aiwa via its
          {" "}<a href="/contact">official contact page</a>
          {" "}or telephone <a href="tel:+96896138461">+968 9613 8461</a>.
          You can also email <a href="mailto:info@aiwamediagroup.com">info@aiwamediagroup.com</a> with the subject Privacy request. Please do not send identity documents or passwords in your initial message.</p>
      </article>
      </main>
    </div>
  );
}
