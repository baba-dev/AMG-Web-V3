import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ShopHeroField } from "@/components/shop/hero-field-loader";
import { SearchJsonLd } from "@/components/search-jsonld";
import { breadcrumbSchema } from "@/lib/organization-schema";
import { ShopSteps } from "@/components/shop/shop-steps";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { CheckoutForm } from "@/components/shop/checkout-form";

export const metadata: Metadata = pageMetadata("/shop/checkout", {
  title: "Checkout | Aiwa Media Group",
  description: "Complete your Aiwa Media Group order and pay securely with Paymob.",
  robots: { index: false, follow: false },
});

export default function CheckoutPage() {
  return (
    <div className="aiwa-site shop-page">
      <AiwaInnerHeader />
      <main id="main-content">
        <SearchJsonLd data={breadcrumbSchema([["Home","/"],["Shop","/shop"],["Checkout","/shop/checkout"]])} />
        <section className="shop-hero" aria-labelledby="shop-checkout-title">
          <ShopHeroField variant="checkout" />
          <ShopSteps current={1} />
          <p className="shop-kicker">SHOP / CHECKOUT</p>
          <h1 id="shop-checkout-title">CHECKOUT.</h1>
        </section>
        <CheckoutForm />
      </main>
    </div>
  );
}
