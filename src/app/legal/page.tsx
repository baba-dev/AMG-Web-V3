import { IaDirectory } from "@/components/ia-directory";
import { pageMetadata } from "@/lib/seo";

const description = "Website privacy information and terms for the Aiwa Media Group website, enquiries, bookings and shop.";
export const metadata = pageMetadata("/legal", {
  title: "Legal | Aiwa Media Group", description,
  openGraph: { title: "Legal | Aiwa Media Group", description, type: "website" },
});
export default function Page() {
  return <IaDirectory path="/legal" label="Legal" headline="CLEAR." emphasis="BY DESIGN." description={description} items={[{"href":"/legal/privacy","label":"Privacy notes","description":"How we handle personal information, requests, bookings, orders and external services."},{"href":"/legal/terms","label":"Website terms","description":"Website use, service fulfilment, cancellation and consumer rights."}]}/>;
}
