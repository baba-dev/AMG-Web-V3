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
        <span className="aiwa-legal__date">WEBSITE INFORMATION / 09 DEC 2026</span>
        <h1>PRIVACY NOTES.</h1>
        <p>These notes describe the current Aiwa V3 presentation website.
          They are not a replacement for the privacy terms of other websites
          that you choose to visit.</p>
        <h2>THE WEBSITE ITSELF</h2>
        <p>This portfolio has no visitor accounts. When an online enquiry form is enabled and you submit it, the website sends the information you provide to Aiwa through Cloudflare Pages Functions, validates the request with Cloudflare Turnstile and anti-abuse limits, stores an accepted submission in a durable Cloudflare D1 delivery queue, and emails the relevant team and a private acknowledgement through our own mail server. Direct email links instead open your own mail application. The shop processes orders separately, as described below.</p>
        <h2>BOOKING A MEETING</h2>
        <p>The Book a Meeting page prepares a request, not a confirmed appointment. Where online submissions are available, the form sends your selected representative, requested day and Muscat time, your name, email and any optional details you enter to our protected enquiry endpoint. Alternatively, you may open a draft in your own email app, where nothing is sent until you press send. Your selected representative, day and time may be kept in the current browser tab to make a refresh easier; your name and contact details are not stored in that booking-draft browser storage.</p>
        <h2>ENQUIRY DELIVERY AND RETENTION</h2>
        <p>Accepted enquiry details are used to process your request and deliver the corresponding transactional emails. Successfully delivered message content is cleared from the queue; necessary delivery metadata and unsuccessfully delivered items follow the current queue retention and diagnostic rules. D1 removes fully delivered queue records after 30 days and clears exhausted payloads older than 30 days. Security and rate-limit data are handled to prevent abuse. Email replies are managed through approved human mailboxes. We do not place tracking pixels in transactional emails.</p>
        <h2>SHOP ORDERS AND PAYMENTS</h2>
        <p>When you buy from the shop we record your name, email address,
          phone number, any note you add, the brief you send after paying, the items ordered and the payment
          reference, so our team can carry out the order and email you a
          receipt. Your basket is kept only in your browser&apos;s local storage.
          You pay on Paymob&apos;s payment page: card details are entered there
          and never reach this website. Paymob handles them under its own
          notices. Order records are used only to fulfil, support and account
          for your order.</p>
        <h2>THEME PREFERENCE</h2>
        <p>The light/dark theme control may save your preferred appearance in
          your browser&apos;s local storage so it can be restored when you return.</p>
        <h2>THIRD-PARTY CONTENT AND CONNECTIONS</h2>
        <p>The full-film player loads a YouTube embed only when you choose to
          open it. External links, including Aiwa&apos;s existing website and
          social networks, may process data under their own notices.
          Cloudflare delivers this static site and may handle connection and
          security information as part of normal service delivery.</p>
        <h2>QUESTIONS OR REQUESTS</h2>
        <p>For privacy enquiries, contact Aiwa via its
          {" "}<a href="/contact">official contact page</a>
          {" "}or telephone <a href="tel:+96896138461">+968 9613 8461</a>.
          Site handling and company-wide practices may differ, so confirm
          applicable terms with Aiwa directly.</p>
      </article>
      </main>
    </div>
  );
}
