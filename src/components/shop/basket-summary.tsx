"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { getCheckoutItem } from "@/lib/shop/catalog";
import { VAT_PERCENT, formatOmr, vatOf } from "@/lib/shop/pricing";
import { useBasket } from "./basket-provider";

function QtyControl({ id, qty, max, title }: { id: string; qty: number; max: number; title: string }) {
  const basket = useBasket();
  // While typing, `draft` holds the raw text; otherwise the input mirrors the basket quantity.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && draft.trim() !== "" && Number.isFinite(Number(draft))) basket.setQty(id, Number(draft));
    setDraft(null);
  };
  return (
    <div className="shop-qty">
      <button type="button" className="shop-qty__dec" aria-label={`Decrease quantity of ${title}`} disabled={qty <= 1} onClick={() => basket.setQty(id, qty - 1)}><Minus size={16} aria-hidden="true" /></button>
      <input type="number" inputMode="numeric" min={1} max={max} value={draft ?? String(qty)} aria-label={`Quantity of ${title}`} onChange={e => setDraft(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === "Enter") commit(); }} />
      <button type="button" className="shop-qty__inc" aria-label={`Increase quantity of ${title}`} disabled={qty >= max} onClick={() => basket.setQty(id, qty + 1)}><Plus size={16} aria-hidden="true" /></button>
    </div>
  );
}

export function BasketSummary({ editable = true, showCheckoutLink = true }: { editable?: boolean; showCheckoutLink?: boolean }) {
  const basket = useBasket();
  return (
    <aside className="shop-basket" id="shop-basket" aria-labelledby="shop-basket-title" data-hydrated={basket.ready ? "true" : "false"}>
      <h2 id="shop-basket-title">YOUR BASKET <span className="shop-basket__count">(<span data-basket-count key={basket.count} className="shop-pop">{basket.count}</span>)</span></h2>
      {basket.notice && <p className="shop-notice" role="status">{basket.notice}</p>}
      {basket.lines.length === 0 ? (
        <p className="shop-basket__empty">Nothing here yet. Add a service to get started.</p>
      ) : (
        <ul className="shop-basket__lines">
          {basket.lines.map(line => {
            const item = getCheckoutItem(line.id);
            if (!item) return null;
            return (
              <li key={line.id} className="shop-basket__line" data-line-id={line.id}>
                <div className="shop-basket__info">
                  <h3>{item.title}</h3>
                  <p>from {formatOmr(item.unitBaisa as number)} / {item.unitLabel}</p>
                </div>
                {editable ? <QtyControl id={line.id} qty={line.qty} max={item.maxQty} title={item.title} /> : <p className="shop-basket__qty">x {line.qty}</p>}
                <p className="shop-basket__line-total">{formatOmr((item.unitBaisa as number) * line.qty)}</p>
                {editable && <button type="button" className="shop-basket__remove" aria-label={`Remove ${item.title}`} onClick={() => basket.remove(line.id)}><X size={18} aria-hidden="true" /></button>}
              </li>
            );
          })}
        </ul>
      )}
      {basket.lines.length > 0 && (
        <dl className="shop-basket__sums">
          <div><dt>Subtotal</dt><dd data-basket-subtotal>{formatOmr(basket.totalBaisa)}</dd></div>
          <div><dt>VAT {VAT_PERCENT}%</dt><dd data-basket-vat>{formatOmr(vatOf(basket.totalBaisa))}</dd></div>
        </dl>
      )}
      <p className="shop-basket__total"><span>TOTAL</span><strong data-basket-total key={basket.totalBaisa} className="shop-pop">{formatOmr(basket.totalBaisa + vatOf(basket.totalBaisa))}</strong></p>
      {basket.lines.length > 0 && <p className="shop-field__hint">Starting prices for the listed scope. Our team confirms the final scope and any difference after payment.</p>}
      {showCheckoutLink && basket.lines.length > 0 && <Link className="shop-checkout-link" href="/shop/checkout">CONTINUE TO CHECKOUT</Link>}
    </aside>
  );
}
