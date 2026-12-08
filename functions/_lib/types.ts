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
  PAYMOB_SECRET_KEY: string;
  PAYMOB_PUBLIC_KEY: string;
  PAYMOB_HMAC_SECRET: string;
  /** Comma-separated Paymob integration IDs. */
  PAYMOB_INTEGRATION_IDS: string;
  PAYMOB_BASE_URL?: string;
  SHOP_ORDER_EMAIL?: string;
  SITE_ORIGIN: string;
  MAIL_STUB?: string;
  /** Checkout refuses payments unless this is exactly "true" (set per environment). */
  SHOP_ENABLED?: string;
};
