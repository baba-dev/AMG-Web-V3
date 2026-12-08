import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { ClientHero } from "@/components/client-directory/client-hero";
import { ClientIndex } from "@/components/client-directory/client-index";
import { ClientConnections, ClientOutro } from "@/components/client-directory/client-connections";
import { ClientTicker, ClientStatement } from "@/components/client-directory/client-statement";
import { WorkMotion } from "@/components/work-motion";
import "@/components/aiwa-polish.css";
import "./client-directory.css";

export const metadata: Metadata = pageMetadata("/about/clients", {
  title: "Good Company — Client Directory | Aiwa Media Group",
  description: "Explore the Aiwa Media Group client archive and selected published work, across industries and disciplines.",

  openGraph: { title: "Good Company — The Aiwa Client Archive", description: "Different ambitions. Different industries. One shared appetite for doing things differently.", type: "website" },
});

export default function ClientDirectoryPage(){
  return <div className="aiwa-site cd-page"><AiwaInnerHeader/><WorkMotion/><div className="work-progress" aria-hidden="true" data-work-progress/><main id="main-content"><SearchJsonLd data={breadcrumbSchema([["Home","/"],["About","/about"],["Clients","/about/clients"]])}/><ClientHero/><ClientTicker/><ClientStatement/><ClientIndex/><ClientConnections/><ClientOutro/></main></div>;
}
