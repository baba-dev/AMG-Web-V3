import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { BookingExperience } from "@/components/booking/booking-experience";
import "@/components/aiwa-polish.css";
import "@/components/booking/booking.css";

export const metadata: Metadata = pageMetadata("/contact/book", {
  title: "Book a Meeting | Aiwa Media Group",
  description: "Request a 30-minute meeting with Aiwa's sales or project team. Choose a day and time, submit a request online where available or use your own email app; the team must confirm.",
  openGraph: { title: "Book a Meeting | Aiwa Media Group", description: "Request a 30-minute meeting with the Aiwa team." },
});

export default function BookPage() {
  return (
    <div className="aiwa-site bk-page">
      <AiwaInnerHeader />
      <main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Contact","/contact"],["Book a meeting","/contact/book"]])}/><BookingExperience /></main>
    </div>
  );
}
