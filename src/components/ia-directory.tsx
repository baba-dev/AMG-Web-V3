import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { siteUrl } from "@/lib/seo";
import "@/components/aiwa-polish.css";
import "./ia-directory.css";

type DirectoryItem = Readonly<{ href: string; label: string; description: string }>;
type Props = Readonly<{
  path: string; label: string; headline: string; emphasis: string;
  description: string; items: readonly DirectoryItem[];
}>;
export function IaDirectory({ path, label, headline, emphasis, description, items }: Props) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage", name: label + " | Aiwa Media Group", url: siteUrl(path), description,
    mainEntity: { "@type": "ItemList", itemListElement: items.map((item, i) => ({
      "@type": "ListItem", position: i + 1, name: item.label, url: new URL(item.href, siteUrl(path)).href,
    })) },
  };
  return <div className="aiwa-site ia-directory">
    <AiwaInnerHeader/>
    <main id="main-content" className="ia-directory__main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
      <SearchJsonLd data={breadcrumbSchema([["Home","/"],[label,path]])}/>
      <header className="ia-directory__hero">
        <p className="ia-directory__meta">AIWA / {label.toUpperCase()} / MUSCAT</p>
        <h1>{headline}<br/><em>{emphasis}</em></h1>
        <p className="ia-directory__lead">{description}</p>
      </header>
      <nav aria-label={label} className="ia-directory__nav">
        <ol>{items.map((item,i)=><li key={item.href}><Link href={item.href}>
          <span className="ia-directory__meta">{String(i+1).padStart(2,"0")}</span>
          <span className="ia-directory__link-copy"><strong>{item.label}</strong><span>{item.description}</span></span>
          <ArrowUpRight aria-hidden="true" size={26}/>
        </Link></li>)}</ol>
      </nav>
      <Link className="ia-directory__enquiry" href="/contact">START A CONVERSATION <ArrowUpRight aria-hidden="true" size={22}/></Link>
    </main>
  </div>;
}
