import type { Metadata } from "next";
import { AiwaInnerHeader } from "@/components/aiwa-inner-header";
import { OrderStatus } from "@/components/shop/order-status";

export const metadata: Metadata = {
  title: "Your order | Aiwa Media Group",
  robots: { index: false, follow: false },
  alternates: { canonical: "/shop/thanks/" },
};

export default function ThanksPage() {
  return (
    <div className="aiwa-site shop-page">
      <AiwaInnerHeader />
      <main id="main-content">
        <section className="shop-hero" aria-labelledby="shop-thanks-title">
          <p className="shop-kicker">SHOP / ORDER</p>
          <h1 id="shop-thanks-title">YOUR ORDER.</h1>
        </section>
        <div className="shop-form-wrap"><OrderStatus /></div>
      </main>
    </div>
  );
}
