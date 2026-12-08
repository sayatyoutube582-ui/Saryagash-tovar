"use client";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

export type Quote = {
  lines: { productId: string; slug: string; name: string; image: string | null; price: number; listPrice: number; quantity: number; maxQty: number; available: boolean; lineTotal: number }[];
  subtotal: number;
  discount: number;
  goods: number;
  deliveryFee: number;
  total: number;
  freeDeliveryFrom: number;
  promoValid: boolean | null;
  promoApplied: boolean;
};

/** Server-calculated cart quote; re-fetched whenever the cart, promo code or method changes. */
export function useQuote(opts: { promo?: string; method?: "PICKUP" | "DELIVERY" } = {}) {
  const { items, ready } = useCart();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify([items.map((i) => [i.productId, i.quantity]), opts.promo, opts.method]);
  useEffect(() => {
    if (!ready) return;
    if (!items.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- empty cart short-circuit
      setQuote(null);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })), promo: opts.promo || undefined, method: opts.method }),
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((q: Quote) => setQuote(q))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready]);
  return { quote, loading };
}
