"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "./CartProvider";
import { useT } from "@/lib/i18n/client";

export function CartButton() {
  const { count, ready } = useCart();
  const { t } = useT();
  return (
    <Link href="/cart" className="relative inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-sage-50" aria-label={t.nav.cart}>
      <ShoppingBag className="h-5 w-5" />
      {ready && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
