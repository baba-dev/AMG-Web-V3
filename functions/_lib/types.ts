/** Minimal structural D1 types so no @cloudflare/workers-types dependency is needed. */
export interface D1Result { success?: boolean; meta?: { changes?: number } }
export interface D1PreparedLike {
  bind(...values: unknown[]): D1PreparedLike;
  run(): Promise<D1Result>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}
export interface D1Like { prepare(sql: string): D1PreparedLike }

export type Env = {
  DB: D1Like;
  EMAIL_DB?: D1Like;
  EMAIL_ENQUIRY_ENABLED?: string;
  EMAIL_BOOKING_ENABLED?: string;
  PAYMOB_SECRET_KEY: string;
  PAYMOB_PUBLIC_KEY: string;
  PAYMOB_HMAC_SECRET: string;
  /** Comma-separated Paymob integration IDs. */
  PAYMOB_INTEGRATION_IDS: string;
  PAYMOB_BASE_URL?: string;
  SHOP_ORDER_EMAIL?: string;
  /** Printed on receipts when set (Omani VAT registration number). */
  SHOP_VAT_NUMBER?: string;
  SITE_ORIGIN: string;
  EMAIL_ENABLED?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_SECURE?: string;
  SMTP_USER?: string;
  SMTP_PASSWORD?: string;
  EMAIL_FROM?: string;
  EMAIL_INTERNAL_TO?: string;
  EMAIL_REPLY_TO?: string;
  EMAIL_CONTACT_TO?: string;
  EMAIL_CAREERS_TO?: string;
  EMAIL_COLLABORATION_TO?: string;
  TURNSTILE_SECRET_KEY?: string;
  EMAIL_TEST_TO?: string;
  EMAIL_RETRY_SECRET?: string;
  EMAIL_ACCEPTANCE_SECRET?: string;
  /** Checkout refuses payments unless this is exactly "true" (set per environment). */
  SHOP_ENABLED?: string;
};
