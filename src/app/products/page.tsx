import { IaDirectory } from "@/components/ia-directory";
import { pageMetadata } from "@/lib/seo";

const description = "Explore packaged software and digital offerings available through Aiwa Media Group.";
export const metadata = pageMetadata("/products", {
  title: "Products | Aiwa Media Group", description,
  openGraph: { title: "Products | Aiwa Media Group", description, type: "website" },
});
export default function Page() {
  return <IaDirectory path="/products" label="Products" headline="MADE TO" emphasis="WORK." description={description} items={[{"href":"/products/saas","label":"SaaS products","description":"Professional email, AI creative tools, restaurant software, point of sale, hosting and business software."}]}/>;
}
