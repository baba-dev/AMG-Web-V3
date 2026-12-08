import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ShopHeroField } from "@/components/shop/hero-field-loader";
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
        <section className="shop-hero" aria-labelledby="shop-checkout-title">
          <ShopHeroField variant="checkout" />
          <p className="shop-kicker">SHOP / CHECKOUT</p>
          <h1 id="shop-checkout-title">CHECKOUT.</h1>
        </section>
        <CheckoutForm />
      </main>
    </div>
  );
}
