import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { ShowcaseHero } from "@/components/case-studies/showcase-hero";
import { ShowcaseIndex } from "@/components/case-studies/showcase-index";
import { ShowcaseChapter } from "@/components/case-studies/showcase-chapter";
import { ShowcaseMotion } from "@/components/case-studies/showcase-motion";
import { ShowcaseOutro } from "@/components/case-studies/showcase-outro";
import { showcaseChapters } from "@/lib/work/case-study-showcase";
import "@/components/aiwa-polish.css";
import "./case-studies.css";

export const metadata: Metadata = pageMetadata("/work/case-studies", {
  title: "Case Studies — Proof in Motion | Aiwa Media Group",
  description: "Explore Aiwa’s selected client stories, documented marketing work and historical campaign results.",

  openGraph: {title: "Less Talk. More Impact. | Aiwa Media Group", description: "Real brands, real challenges and meaningful results.", type: "website"}
});
export default function CaseStudyShowcasePage() {
  return <div className="aiwa-site cs-page"><AiwaInnerHeader/><main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["Work","/work"],["Case studies","/work/case-studies"]])}/>
    <ShowcaseHero/><ShowcaseMotion/>
    <ShowcaseIndex/>
    {showcaseChapters.map((chapter, index) => <ShowcaseChapter key={chapter.slug} chapter={chapter} index={index}/>)}
    <ShowcaseOutro/>
  </main></div>;
}
