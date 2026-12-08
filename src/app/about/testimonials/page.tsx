import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { StageRuntime } from "@/components/pillar-stage/stage-runtime";
import { TestimonialsExperience } from "@/components/testimonials/testimonials-experience";
import "@/components/aiwa-polish.css";
import "@/app/services/specialisms-directory.css";
import "@/app/services/[slug]/specialism-detail.css";

export const metadata: Metadata = pageMetadata("/about/testimonials", {
  title: "Customer Testimonials | What Clients Say About Aiwa Media Group",
  description: "Statements from Aiwa Media Group clients across web, technology, marketing and events in Oman and the UAE.",

  openGraph: { title: "Customer Testimonials | Aiwa Media Group", description: "Statements from clients across web, technology, marketing and events." },
});

const vars = { "--spec-accent": "#e3a35d", "--spec-ink": "#2a1d0e" } as CSSProperties;

export default function TestimonialsPage() {
  return (
    <div className="aiwa-site spec-site spec-detail spec-detail--testimonials" style={vars}>
      <AiwaInnerHeader />
      <StageRuntime><main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["About","/about"],["Testimonials","/about/testimonials"]])}/><TestimonialsExperience /></main></StageRuntime>
    </div>
  );
}
