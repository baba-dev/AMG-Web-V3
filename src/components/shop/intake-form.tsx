"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

type IntakeInfo = { ref: string; items: { id: string; title: string; qty: number; requirements: string; timeline: string }[]; submitted: boolean };
type View = { kind: "loading" } | { kind: "invalid" } | { kind: "form"; info: IntakeInfo; ref: string; token: string } | { kind: "done" };

export function IntakeForm() {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [business, setBusiness] = useState("");
  const [contact, setContact] = useState("");
  const [extra, setExtra] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const ref = p.get("ref") ?? "", token = p.get("t") ?? "";
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/intake?ref=${encodeURIComponent(ref)}&t=${encodeURIComponent(token)}`, { cache: "no-store" });
        if (!res.ok) throw new Error("bad");
        const info = (await res.json()) as IntakeInfo;
        if (!cancelled) setView({ kind: "form", info, ref, token });
      } catch { if (!cancelled) setView({ kind: "invalid" }); }
    })();
    return () => { cancelled = true; };
  }, []);

  if (view.kind === "loading") return <p className="shop-empty" aria-busy="true">Loading your order…</p>;
  if (view.kind === "invalid") {
    return (
      <div>
        <p className="shop-empty">This link is not valid, or the payment has not been confirmed yet. Use the link in your receipt email, or contact us with your order reference.</p>
        <Link className="shop-back" href="/contact">CONTACT US</Link>
      </div>
    );
  }
  if (view.kind === "done") {
    return (
      <div role="status">
        <p className="shop-empty">Thank you. Our team has your brief and will be in touch to confirm scope and start the work. You can reopen the link in your receipt email to add more.</p>
        <Link className="shop-back" href="/">BACK TO AIWA</Link>
      </div>
    );
  }
  const { info, ref, token } = view;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!business.trim()) { setError("Please enter your business name."); document.getElementById("intake-business")?.focus(); return; }
    if (!info.items.some(i => (answers[i.id] ?? "").trim())) { setError("Please answer at least one question about your order."); return; }
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref, t: token, answers: { business, contact, extra, items: info.items.map(i => ({ id: i.id, answer: answers[i.id] ?? "" })) } }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) throw new Error(data?.error || "We could not save your answers. Please try again.");
      setView({ kind: "done" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form className="shop-form" onSubmit={onSubmit} noValidate aria-describedby={error ? "intake-error" : undefined}>
      <p className="shop-lead">Order <strong>{info.ref}</strong>. {info.submitted ? "We already have a brief; submitting again replaces it." : "Tell us what we need to begin."} Never type passwords, access keys, payment-card information or sensitive personal information here. Read our <Link href="/legal/privacy">Privacy Notes</Link>.</p>
      <div className="shop-field">
        <label htmlFor="intake-business">Business or brand name</label>
        <input id="intake-business" name="business" type="text" autoComplete="organization" required value={business} onChange={e => setBusiness(e.target.value)} />
      </div>
      <div className="shop-field">
        <label htmlFor="intake-contact">Best way and time to reach you</label>
        <input id="intake-contact" name="contact" type="text" autoComplete="off" value={contact} onChange={e => setContact(e.target.value)} />
      </div>
      {info.items.map(i => (
        <fieldset key={i.id} className="shop-intake-item">
          <legend>{i.title}{i.qty > 1 ? ` x ${i.qty}` : ""}</legend>
          <div className="shop-field">
            <label htmlFor={`intake-${i.id}`}>Your answers</label>
            <textarea id={`intake-${i.id}`} aria-describedby={`intake-hint-${i.id}`} value={answers[i.id] ?? ""} maxLength={3000} onChange={e => setAnswers(a => ({ ...a, [i.id]: e.target.value }))} />
            <p id={`intake-hint-${i.id}`} className="shop-field__hint">We need: {i.requirements}</p>
          </div>
        </fieldset>
      ))}
      <div className="shop-field">
        <label htmlFor="intake-extra">Anything else (optional)</label>
        <textarea id="intake-extra" value={extra} maxLength={3000} onChange={e => setExtra(e.target.value)} />
      </div>
      {error && <p id="intake-error" className="shop-form-error" role="alert">{error}</p>}
      <button type="submit" className="shop-submit" disabled={busy}>{busy ? "SENDING…" : "SEND TO THE TEAM"}</button>
    </form>
  );
}
