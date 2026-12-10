import { IaDirectory } from "@/components/ia-directory";
import { pageMetadata } from "@/lib/seo";
import { saasProducts } from "@/lib/saas-products";

const description = "Discover professional email, AI creative tools, restaurant software, point of sale, hosting and business software through Aiwa Media Group.";
export const metadata = pageMetadata("/products", {
  title: "Products | Aiwa Media Group", description,
  openGraph: { title: "Products | Aiwa Media Group", description, type: "website" },
});
export default function Page() {
  return <IaDirectory path="/products" label="Products" headline="MADE TO" emphasis="WORK." description={description} items={[
    ...saasProducts.map(product => ({ href: `/products/saas?offering=${product.id}#saas-products`, label: product.name, description: product.copy })),
    { href: "/products/saas", label: "Explore all SaaS offerings", description: "Compare the offerings in our interactive product explorer." },
    { href: "/services/development", label: "Custom software development", description: "Explore bespoke websites, software and connected business systems." },
  ]}/>;
}
