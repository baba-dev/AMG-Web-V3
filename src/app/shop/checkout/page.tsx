import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { CheckoutForm } from "@/components/shop/checkout-form";

export const metadata: Metadata = {
  title: "Checkout | Aiwa Media Group",
  robots: { index: false, follow: false },
  alternates: { canonical: "/shop/checkout/" },
};

export default function CheckoutPage() {
  return (
    <div className="aiwa-site shop-page">
      <AiwaInnerHeader />
      <main id="main-content">
        <section className="shop-hero" aria-labelledby="shop-checkout-title">
          <p className="shop-kicker">SHOP / CHECKOUT</p>
          <h1 id="shop-checkout-title">CHECKOUT.</h1>
        </section>
        <CheckoutForm />
      </main>
    </div>
  );
}
