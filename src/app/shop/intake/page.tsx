import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ShopHeroField } from "@/components/shop/hero-field-loader";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { ShopSteps } from "@/components/shop/shop-steps";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { IntakeForm } from "@/components/shop/intake-form";

export const metadata: Metadata = pageMetadata("/shop/intake", {
  title: "Order brief | Aiwa Media Group",
  description: "Tell Aiwa Media Group what is needed to start your paid order.",
  robots: { index: false, follow: false },
});

export default function IntakePage() {
  return (
    <div className="aiwa-site shop-page">
      <AiwaInnerHeader />
      <main id="main-content">
        <SearchJsonLd data={breadcrumbSchema([["Home","/"],["Shop","/shop"],["Order brief","/shop/intake"]])} />
        <section className="shop-hero" aria-labelledby="shop-intake-title">
          <ShopHeroField variant="checkout" />
          <ShopSteps current={3} />
          <p className="shop-kicker">SHOP / BRIEF</p>
          <h1 id="shop-intake-title">ORDER BRIEF.</h1>
        </section>
        <div className="shop-form-wrap"><IntakeForm /></div>
      </main>
    </div>
  );
}
