import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { directoryGroups, shopDirectory } from "@/lib/search-catalog";
import { pageMetadata } from "@/lib/seo";
import "@/components/aiwa-polish.css";
import "@/components/ia-directory.css";
import "./sitemap.css";

export const metadata=pageMetadata("/resources/sitemap",{
  title:"Site directory | Aiwa Media Group",
  description:"Browse Aiwa Media Group's public services, portfolio projects, software products, resources, contact information and legal pages.",
});
export default function SiteDirectory(){
  return <div className="aiwa-site ia-directory search-directory"><AiwaInnerHeader/>
    <main id="main-content" className="ia-directory__main">
      <SearchJsonLd data={breadcrumbSchema([["Home","/"],["Resources","/resources"],["Site directory","/resources/sitemap"]])}/>
      <header className="ia-directory__hero">
        <p className="ia-directory__meta">AIWA / SITE DIRECTORY</p>
        <h1>FIND YOUR<br/><em>WAY.</em></h1>
        <p className="ia-directory__lead">Explore Aiwa&apos;s services, published project stories, software offerings and useful information.</p>
      </header>
      <nav aria-label="Site directory" className="search-directory__groups">
        {directoryGroups.map(group=><section key={group.name} aria-label={group.name}>
          <h2>{group.name}</h2><ul>{group.items.map(item=><li key={item.path}><Link href={item.path}>{item.label}<ArrowUpRight size={18} aria-hidden="true"/></Link></li>)}</ul>
        </section>)}
        <section aria-label="Shop services">
          <h2>Shop services</h2>
          {shopDirectory.map(category=><details key={category.name}><summary>{category.name} ({category.items.length})</summary>
            <ul>{category.items.map(item=><li key={item.path}><Link href={item.path}>{item.label}<ArrowUpRight size={18} aria-hidden="true"/></Link></li>)}</ul>
          </details>)}
        </section>
      </nav>
    </main>
  </div>;
}
