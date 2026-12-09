import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ThanksHeroField } from "@/components/shop/hero-field-loader";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { ShopSteps } from "@/components/shop/shop-steps";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { OrderStatus } from "@/components/shop/order-status";

export const metadata: Metadata = pageMetadata("/shop/thanks", {
  title: "Your order | Aiwa Media Group",
  description: "The status of your Aiwa Media Group order.",
  robots: { index: false, follow: false },
});

export default function ThanksPage() {
  return (
    <div className="aiwa-site shop-page">
      <AiwaInnerHeader />
      <main id="main-content">
        <SearchJsonLd data={breadcrumbSchema([["Home","/"],["Shop","/shop"],["Your order","/shop/thanks"]])} />
        <section className="shop-hero" aria-labelledby="shop-thanks-title">
          <ThanksHeroField />
          <ShopSteps current={2} />
          <p className="shop-kicker">SHOP / ORDER</p>
          <h1 id="shop-thanks-title">YOUR ORDER.</h1>
        </section>
        <div className="shop-form-wrap"><OrderStatus /></div>
      </main>
    </div>
  );
}
