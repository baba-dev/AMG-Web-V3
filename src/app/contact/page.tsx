import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema, webPageSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { ContactConsole } from "@/components/contact/contact-console";
import { ContactHeroV2 } from "@/components/contact/contact-hero-v2";
import { ContactMotion } from "@/components/contact-motion";
import "@/components/aiwa-polish.css";
import "./contact-page.css";

export const metadata: Metadata = pageMetadata("/contact", {
  title: "Contact Aiwa | Let's Make Some Noise | Aiwa Media Group",
  description: "Start a project, book a meeting, ask a question or visit Aiwa Media Group in Muscat, Oman. One form for every way to reach our creative, digital, production and technology team.",

  openGraph: {
    title: "Say Hello — Aiwa Media Group",
    description: "Something to say? We'd love to hear it. One form, every way in, from Aiwa Media Group in Muscat, Oman.",
    type: "website",
  },
});

export default function AiwaContactPage() {
  return (
    <div className="aiwa-site contact-page" data-contact-page>
      <AiwaInnerHeader />
      <ContactMotion />
      <main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Contact","/contact"]])}/><SearchJsonLd data={webPageSchema("/contact","ContactPage",String(metadata.title),String(metadata.description))}/>
        <ContactHeroV2 />
        <ContactConsole />
      </main>
    </div>
  );
}
