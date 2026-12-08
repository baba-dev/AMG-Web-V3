import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { DownloadsExperience } from "@/components/downloads/downloads-experience";
import "@/components/aiwa-polish.css";
import "@/components/downloads/downloads.css";

export const metadata: Metadata = pageMetadata("/resources/downloads", {
  title: "Downloadables | Aiwa Media Group Brochures and Guides",
  description: "Download Aiwa Media Group's product brochures and user guides as PDFs: Aiwa Creators, MenuMinute and BabaBuilds ERP.",

  openGraph: { title: "Downloadables | Aiwa Media Group", description: "Product brochures and user guides as PDFs." },
});

export default function DownloadsPage() {
  return (
    <div className="aiwa-site dl-page">
      <AiwaInnerHeader />
      <main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Resources","/resources"],["Downloads","/resources/downloads"]])}/><DownloadsExperience /></main>
    </div>
  );
}
