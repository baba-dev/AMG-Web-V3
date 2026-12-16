import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import "@/components/aiwa-polish.css";
import "../legal.css";

export const metadata: Metadata = pageMetadata("/legal/terms", {
  title: "Website Information & Terms | Aiwa Media Group",
  description: "General information about the Aiwa Media Group V3 portfolio site.",
});

export default function SiteTerms() {
  return (
    <div className="aiwa-site aiwa-legal-page">
      <AiwaInnerHeader />
      <main className="aiwa-legal" id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Legal","/legal"],["Terms","/legal/terms"]])}/>
      <article className="aiwa-legal__main">
        <Link href="/" className="aiwa-legal__back">← BACK TO THE SITE</Link>
        <span className="aiwa-legal__date">WEBSITE INFORMATION / 10 DEC 2026</span>
        <h1>SITE TERMS.</h1>
        <p>This website presents Aiwa Media Group, a business of
          Ahmed Al Ajmi Trading, based in Muscat, Oman.</p>
        <h2>EDITORIAL SHOWCASE</h2>
        <p>The portfolio visual compositions are original editorial
          illustrations and are not photographs of client projects, a studio
          or physical office. Project links point to the company&apos;s
          published case studies or service examples.</p>
        <h2>OWNERSHIP AND LINKS</h2>
        <p>Company and client names and marks remain with their respective
          owners. This website links to third-party platforms; those sites
          provide their own content and terms. Contact Aiwa if you find an
          inaccurate description or wish to discuss image rights.</p>
        <h2>SHOP PAYMENTS</h2>
        <p>Shop prices are starting prices in Omani rials (OMR) for the scope
          listed, shown excluding VAT; 5% VAT is added at checkout. Payments are
          processed by Paymob. Our team confirms the final scope with you after
          you order, and any difference is agreed with you before extra work
          starts. Monthly plans and custom work are arranged by WhatsApp and are
          not charged online. An order is confirmed when payment succeeds and you receive a
          receipt by email. Aiwa then carries out the work manually. Delivery dates depend on the agreed scope, availability and receipt of any required materials. Additional charges require agreement before additional work starts.</p>
        <h2>FULFILMENT AND CANCELLATION</h2>
        <p>Online services are fulfilled by our team rather than automatically delivered at payment. The product description, order receipt and subsequent agreed scope describe the work. Contact us promptly with your order reference if you need to change or cancel an order. We will explain the work already performed, any agreed costs, and the applicable cancellation or refund options before resolving the request. A meeting request is not a confirmed appointment.</p>
        <h2>REFUNDS AND CONSUMER RIGHTS</h2>
        <p>If a payment is duplicated, a service is not supplied as agreed, or a problem arises with fulfilment, contact Aiwa through the official contact page. We will review the payment and agreed scope, communicate the available remedy, and arrange any applicable refund through the original payment method where possible. These terms do not exclude or restrict mandatory rights or remedies under applicable Omani consumer protection law. You may contact Oman&apos;s Consumer Protection Authority regarding an unresolved complaint.</p>
        <h2>PRIVACY AND COMMUNICATIONS</h2>
        <p>See our <Link href="/legal/privacy">Privacy Notes</Link> for how we process enquiries, bookings and orders. Payment and acknowledgement messages relate to your request or order, rather than marketing subscriptions.</p>
        <h2>PROJECT ENQUIRIES</h2>
        <p>Information on this portfolio is an introduction, not a
          quotation, contract or offer of a specific service.
          For proposals, formal terms or questions, use
          {" "}<a href="/contact">Aiwa&apos;s official contact page</a>.
        </p>
      </article>
      </main>
    </div>
  );
}
