import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { shopLaunched } from "@/lib/shop/launch";
import { ShopHeroField } from "@/components/shop/hero-field-loader";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { ShopSteps } from "@/components/shop/shop-steps";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { BasketSummary } from "@/components/shop/basket-summary";
import { ShopCatalog } from "@/components/shop/shop-catalog";

export const metadata: Metadata = pageMetadata("/shop", {
  title: "Shop | Aiwa Media Group",
  description: "Pay online for Aiwa Media Group services in Omani rials. Monthly plans and custom work start on WhatsApp.",
  ...(shopLaunched ? {} : { robots: { index: false, follow: false } }),
});

export default function ShopPage() {
  return (
    <div className="aiwa-site shop-page">
      <AiwaInnerHeader />
      <main id="main-content">
        <SearchJsonLd data={breadcrumbSchema([["Home","/"],["Shop","/shop"]])} />
        <section className="shop-hero" aria-labelledby="shop-title">
          <ShopHeroField variant="shop" />
          <ShopSteps current={0} />
          <p className="shop-kicker">SHOP / MUSCAT</p>
          <h1 id="shop-title">THE SHOP.</h1>
          <p className="shop-lead">Pay online for Aiwa services. Prices are starting prices in Omani rials, excluding 5% VAT, and payments are processed by Paymob. Monthly plans and custom work start on WhatsApp. Our team confirms the final scope with you after you order.</p>
          <a className="shop-hero__jump" href="#shop-basket">VIEW BASKET</a>
        </section>
        <div className="shop-layout">
          <ShopCatalog />
          <BasketSummary />
        </div>
      </main>
    </div>
  );
}
