"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatOmr } from "@/lib/shop/pricing";
import { useBasket } from "./basket-provider";
import { LAST_REF_KEY } from "./checkout-form";

type Status = "pending" | "paid" | "failed";
type OrderInfo = { status: Status; totalBaisa: number; items: { title: string; qty: number }[] };
type View = { kind: "no-ref" } | { kind: "loading" } | { kind: "info"; ref: string; info: OrderInfo } | { kind: "stalled"; ref: string };

const REF_PATTERN = /^AIWA-[A-Z2-7]{10}$/;
export const PAID_EVENT = "aiwa-shop-paid";
const POLL_MS = 3000;
const MAX_POLLS = 20;

export function OrderStatus() {
  const basket = useBasket();
  const [view, setView] = useState<View>({ kind: "loading" });
  const { clear } = basket;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let stored = "";
    try { stored = sessionStorage.getItem(LAST_REF_KEY) ?? ""; } catch { stored = ""; }
    // Paymob's redirect carries our reference as merchant_order_id; ours as ref. Only well-formed references are used.
    const candidates = [params.get("ref"), params.get("merchant_order_id"), stored];
    const ref = candidates.find((c): c is string => typeof c === "string" && REF_PATTERN.test(c)) ?? "";
    // Reading the URL needs the browser, so the no-reference state is set after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!ref) { setView({ kind: "no-ref" }); return; }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let polls = 0;
    const poll = async () => {
      polls++;
      let info: OrderInfo | null = null;
      try {
        const res = await fetch(`/api/order-status?ref=${encodeURIComponent(ref)}`, { cache: "no-store" });
        if (res.ok) info = (await res.json()) as OrderInfo;
      } catch { /* retry below */ }
      if (cancelled) return;
      if (info) {
        setView({ kind: "info", ref, info });
        if (info.status === "paid") {
          // Only the order just placed in this tab empties the basket; opening an old receipt link must not.
          if (stored === ref) { clear(); try { sessionStorage.removeItem(LAST_REF_KEY); } catch { /* ignore */ } }
          window.dispatchEvent(new CustomEvent(PAID_EVENT));
          return;
        }
        if (info.status === "failed") return;
      }
      if (polls >= MAX_POLLS) { setView({ kind: "stalled", ref }); return; }
      timer = setTimeout(poll, POLL_MS);
    };
    poll();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [clear]);

  if (view.kind === "loading") return <p className="shop-empty" aria-busy="true">Checking your order…</p>;
  if (view.kind === "no-ref") {
    return (
      <div>
        <p className="shop-empty">We could not find an order reference for this page. If you have just paid, check your email for your receipt.</p>
        <Link className="shop-back" href="/shop">BACK TO THE SHOP</Link>
      </div>
    );
  }
  if (view.kind === "stalled") {
    return (
      <div role="status">
        <p className="shop-empty">We are still confirming your payment. Your order reference is <strong>{view.ref}</strong>. You will receive a receipt by email once it is confirmed; contact us if you do not.</p>
        <Link className="shop-back" href="/contact">CONTACT US</Link>
      </div>
    );
  }
  const { ref, info } = view;
  return (
    <div role="status" className="shop-result" data-status={info.status}>
      {info.status === "pending" && <h2>CONFIRMING YOUR PAYMENT…</h2>}
      {info.status === "paid" && <h2>PAYMENT RECEIVED.</h2>}
      {info.status === "failed" && <h2>PAYMENT NOT COMPLETED.</h2>}
      <p className="shop-lead">Order reference <strong>{ref}</strong></p>
      {info.status === "pending" && <p className="shop-empty">Please keep this page open for a moment.</p>}
      {info.status === "paid" && <p className="shop-empty">Thank you. A receipt is on its way to your email and our team will be in touch to start the work.</p>}
      {info.status === "failed" && <p className="shop-empty">The payment was not completed. Your basket is still saved. If you were charged, contact us with your order reference.</p>}
      <ul className="shop-result__items">
        {info.items.map(i => <li key={i.title}>{i.title} x {i.qty}</li>)}
      </ul>
      <p className="shop-basket__total"><span>TOTAL</span><strong>{formatOmr(info.totalBaisa)}</strong></p>
      {info.status === "failed" && <Link className="shop-back" href="/shop/checkout">TRY AGAIN</Link>}
    </div>
  );
}
