import { IaDirectory } from "@/components/ia-directory";
import { pageMetadata } from "@/lib/seo";

const description = "Find product information, brochures and user guides to help you explore our offerings.";
export const metadata = pageMetadata("/resources", {
  title: "Resources | Aiwa Media Group", description,
  openGraph: { title: "Resources | Aiwa Media Group", description, type: "website" },
});
export default function Page() {
  return <IaDirectory path="/resources" label="Resources" headline="KNOW MORE." emphasis="DO MORE." description={description} items={[{"href":"/resources/downloads","label":"Downloadables","description":"Access the Aiwa brochure, service directory and product guides in PDF format."},{"href":"/resources/sitemap","label":"Site directory","description":"Browse all published services, projects, products and company information."}]}/>;
}
