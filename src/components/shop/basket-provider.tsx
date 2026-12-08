"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { BASKET_KEY, addToBasket, basketCount, basketTotalBaisa, removeLine, sanitizeBasket, setQty } from "@/lib/shop/basket";
import type { BasketLine } from "@/lib/shop/pricing";

type BasketApi = {
  lines: BasketLine[];
  ready: boolean;
  notice: string | null;
  count: number;
  totalBaisa: number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const BasketContext = createContext<BasketApi | null>(null);

export function BasketProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BasketLine[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    // Hydrate from localStorage after mount (an external store) so server and client markup match.
    /* eslint-disable react-hooks/set-state-in-effect */
    let raw: unknown = null;
    try { raw = JSON.parse(localStorage.getItem(BASKET_KEY) ?? "null"); } catch { raw = null; }
    const { lines: stored, dropped } = sanitizeBasket(raw);
    setLines(stored);
    if (dropped > 0) setNotice("Some items in your saved basket are no longer available and were removed.");
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(BASKET_KEY, JSON.stringify(lines)); } catch { /* storage unavailable: basket lasts for this visit */ }
  }, [lines, ready]);

  const add = useCallback((id: string, qty = 1) => setLines(l => addToBasket(l, id, qty)), []);
  const setLineQty = useCallback((id: string, qty: number) => setLines(l => setQty(l, id, qty)), []);
  const remove = useCallback((id: string) => setLines(l => removeLine(l, id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<BasketApi>(
    () => ({ lines, ready, notice, count: basketCount(lines), totalBaisa: basketTotalBaisa(lines), add, setQty: setLineQty, remove, clear }),
    [lines, ready, notice, add, setLineQty, remove, clear],
  );
  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket(): BasketApi {
  const ctx = useContext(BasketContext);
  if (!ctx) throw new Error("useBasket must be used inside BasketProvider");
  return ctx;
}
