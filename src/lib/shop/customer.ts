export type CustomerField = "name" | "email" | "phone" | "note";
export type Customer = { name: string; email: string; phone: string; note: string };
export type CustomerResult = { ok: true; customer: Customer } | { ok: false; field: CustomerField; error: string };

/** Shared by the checkout form and the server so both enforce the same rules. */
export function validateCustomer(raw: unknown): CustomerResult {
  const c = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!c) return { ok: false, field: "name", error: "Please enter your details." };
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = str(c.name), email = str(c.email), phone = str(c.phone);
  const note = typeof c.note === "string" ? c.note.trim() : "";
  if (name.length < 1 || name.length > 100) return { ok: false, field: "name", error: "Please enter your name (up to 100 characters)." };
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return { ok: false, field: "email", error: "Please enter a valid email address." };
  if (!/^[0-9+\-() ]{6,20}$/.test(phone)) return { ok: false, field: "phone", error: "Please enter a valid phone number." };
  if (note.length > 500) return { ok: false, field: "note", error: "Your note is too long (500 characters maximum)." };
  return { ok: true, customer: { name, email, phone, note } };
}
