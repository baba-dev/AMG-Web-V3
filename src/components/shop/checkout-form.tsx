"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { validateCustomer, type CustomerField } from "@/lib/shop/customer";
import { BasketSummary } from "./basket-summary";
import { useBasket } from "./basket-provider";

export const LAST_REF_KEY = "aiwa-shop-last-ref";

const fields: readonly { name: CustomerField; label: string; type: string; autoComplete: string; required: boolean; hint?: string }[] = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true, hint: "Your receipt is sent here." },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", required: true, hint: "Include the country code, for example +968." },
  { name: "note", label: "Note for our team (optional)", type: "text", autoComplete: "off", required: false },
];

export function CheckoutForm() {
  const basket = useBasket();
  const [values, setValues] = useState<Record<CustomerField, string>>({ name: "", email: "", phone: "", note: "" });
  const [errors, setErrors] = useState<Partial<Record<CustomerField, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  if (!basket.ready) return <div className="shop-form-wrap" aria-busy="true"><p className="shop-empty">Loading your basket…</p></div>;
  if (basket.lines.length === 0) {
    return (
      <div className="shop-form-wrap">
        <p className="shop-empty">Your basket is empty.</p>
        <Link className="shop-back" href="/shop">BACK TO THE SHOP</Link>
      </div>
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (inFlight.current) return;
    const result = validateCustomer(values);
    if (!result.ok) {
      setErrors({ [result.field]: result.error });
      setFormError(null);
      document.getElementById(`shop-field-${result.field}`)?.focus();
      return;
    }
    setErrors({});
    setFormError(null);
    inFlight.current = true;
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: basket.lines.map(l => ({ id: l.id, qty: l.qty })), customer: result.customer }),
      });
      const data = (await res.json().catch(() => null)) as { checkoutUrl?: string; ref?: string; error?: string } | null;
      if (!res.ok || !data?.checkoutUrl) throw new Error(data?.error || "We could not start the payment. Please try again.");
      try { sessionStorage.setItem(LAST_REF_KEY, data.ref ?? ""); } catch { /* optional convenience only */ }
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <div className="shop-layout shop-checkout">
      <form className="shop-form" onSubmit={onSubmit} noValidate aria-describedby={formError ? "shop-form-error" : undefined}>
        <h2>YOUR DETAILS</h2>
        {fields.map(f => {
          const err = errors[f.name];
          const describedBy = [f.hint ? `shop-hint-${f.name}` : "", err ? `shop-error-${f.name}` : ""].filter(Boolean).join(" ") || undefined;
          return (
            <div key={f.name} className="shop-field">
              <label htmlFor={`shop-field-${f.name}`}>{f.label}</label>
              <input id={`shop-field-${f.name}`} name={f.name} type={f.type} autoComplete={f.autoComplete} required={f.required} value={values[f.name]} aria-invalid={err ? "true" : undefined} aria-describedby={describedBy} onChange={e => setValues(v => ({ ...v, [f.name]: e.target.value }))} />
              {f.hint && <p id={`shop-hint-${f.name}`} className="shop-field__hint">{f.hint}</p>}
              {err && <p id={`shop-error-${f.name}`} className="shop-field__error">{err}</p>}
            </div>
          );
        })}
        {formError && <p id="shop-form-error" className="shop-form-error" role="alert">{formError}</p>}
        <p className="shop-field__hint">Before paying, read our <Link href="/legal/terms">Site Terms</Link> and <Link href="/legal/privacy">Privacy Notes</Link>. We use your details to process payment, fulfil your order and issue your receipt. Do not enter passwords or sensitive personal information.</p>
        <button type="submit" className="shop-submit" disabled={busy}>{busy ? "REDIRECTING TO PAYMENT…" : "PAY SECURELY WITH PAYMOB"}</button>
        <p className="shop-field__hint">You will be taken to Paymob to pay by card. Prices are in Omani rials (OMR).</p>
      </form>
      <BasketSummary editable={false} showCheckoutLink={false} />
    </div>
  );
}
