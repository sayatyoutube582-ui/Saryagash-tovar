"use client";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "./CartProvider";
import { useT } from "@/lib/i18n/client";
import type { CardProduct } from "@/lib/catalog";
import { canPurchase } from "@/lib/pricing";
import { cn } from "@/lib/format";

type P = Pick<CardProduct, "id" | "slug" | "name" | "price" | "image" | "maxQty" | "availability">;

export function AddToCartButton({ product, withQty = false, className }: { product: P; withQty?: boolean; className?: string }) {
  const { add } = useCart();
  const { t } = useT();
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const enabled = canPurchase(product.availability) && product.maxQty > 0;
  const onAdd = () => {
    add({ productId: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image, maxQty: product.maxQty }, qty);
    setDone(true);
    setTimeout(() => setDone(false), 1400);
  };
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {withQty && enabled && (
        <div className="inline-flex items-center rounded-full border border-line bg-white">
          <button type="button" className="p-2.5 disabled:opacity-40" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="−">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold" aria-label={t.product.quantity}>{qty}</span>
          <button type="button" className="p-2.5 disabled:opacity-40" onClick={() => setQty((q) => Math.min(product.maxQty, q + 1))} disabled={qty >= product.maxQty} aria-label="+">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      )}
      <button type="button" onClick={onAdd} disabled={!enabled} className={cn("btn-primary flex-1", withQty ? "py-3" : "btn-sm py-2")}>
        {done ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
        {!enabled ? t.product.outOfStock : done ? t.product.added : t.product.addToCart}
      </button>
    </div>
  );
}
