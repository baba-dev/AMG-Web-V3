import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { shopLaunched } from "@/lib/shop/launch";
import { ShopHeroField } from "@/components/shop/hero-field-loader";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { BasketSummary } from "@/components/shop/basket-summary";
import { ShopCatalog } from "@/components/shop/shop-catalog";

export const metadata: Metadata = pageMetadata("/shop", {
  title: "Shop | Aiwa Media Group",
  description: "Pay online for Aiwa Media Group services, professional email accounts and credits for Aiwa tools.",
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
          <p className="shop-kicker">SHOP / MUSCAT</p>
          <h1 id="shop-title">THE SHOP.</h1>
          <p className="shop-lead">Pay online for Aiwa services, professional email and tool credits. Payments are processed by Paymob in Omani rials; our team receives your order as soon as payment clears and gets in touch.</p>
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
