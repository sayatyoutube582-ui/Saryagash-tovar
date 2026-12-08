"use client";
import Link from "next/link";
import { ImageOff, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { useQuote } from "./useQuote";
import { useT } from "@/lib/i18n/client";
import { formatKZT } from "@/lib/format";
import { whatsappLink } from "@/lib/phone";

export function CartView({ whatsapp }: { whatsapp: string }) {
  const { t } = useT();
  const { items, ready, setQty, remove } = useCart();
  const { quote } = useQuote();

  if (!ready) return <div className="card h-64 animate-pulse" />;
  if (!items.length) {
    return (
      <div className="card flex flex-col items-center gap-4 p-14 text-center">
        <ShoppingBag className="h-12 w-12 text-sage-300" />
        <p className="text-lg font-medium">{t.cart.empty}</p>
        <Link href="/catalog" className="btn-primary">{t.cart.continue}</Link>
      </div>
    );
  }
  const lineFor = (id: string) => quote?.lines.find((l) => l.productId === id);
  const waText =
    t.cart.whatsAppGreeting +
    "\n" +
    items
      .map((i) => {
        const l = lineFor(i.productId);
        return `• ${l?.name ?? i.name} × ${i.quantity}${l ? ` — ${formatKZT(l.lineTotal)}` : ""}`;
      })
      .join("\n") +
    (quote ? `\n${t.cart.total}: ${formatKZT(quote.goods)}` : "");

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <ul className="card divide-y divide-line">
        {items.map((i) => {
          const l = lineFor(i.productId);
          const price = l?.price ?? i.price;
          const unavailable = l ? !l.available : false;
          const removed = quote && !l;
          return (
            <li key={i.productId} className="flex gap-4 p-4 sm:p-5">
              <Link href={`/product/${i.slug}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sage-50 sm:h-24 sm:w-24">
                {i.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sage-300"><ImageOff className="h-6 w-6" /></div>
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/product/${i.slug}`} className="font-medium leading-snug hover:text-sage-700">{l?.name ?? i.name}</Link>
                  <button type="button" onClick={() => remove(i.productId)} className="rounded-full p-1.5 text-muted hover:bg-red-50 hover:text-red-600" aria-label={t.cart.remove}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {(unavailable || removed) && <p className="text-xs font-medium text-red-600">{t.product.outOfStock}</p>}
                <div className="mt-auto flex items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-line">
                    <button type="button" className="p-2 disabled:opacity-40" disabled={i.quantity <= 1} onClick={() => setQty(i.productId, i.quantity - 1)} aria-label="−"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center text-sm font-semibold">{i.quantity}</span>
                    <button type="button" className="p-2 disabled:opacity-40" disabled={i.quantity >= (l?.maxQty ?? i.maxQty)} onClick={() => setQty(i.productId, i.quantity + 1)} aria-label="+"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{formatKZT(price * i.quantity)}</div>
                    {l && l.price < l.listPrice && <div className="text-xs text-muted line-through">{formatKZT(l.listPrice * i.quantity)}</div>}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <aside className="card h-fit p-6 lg:sticky lg:top-24">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-muted">{t.cart.subtotal}</dt><dd>{quote ? formatKZT(quote.subtotal) : "…"}</dd></div>
          {quote && quote.discount > 0 && (
            <div className="flex justify-between text-sage-700"><dt>{t.cart.discount}</dt><dd>−{formatKZT(quote.discount)}</dd></div>
          )}
          <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>{t.cart.total}</dt><dd>{quote ? formatKZT(quote.goods) : "…"}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-muted">{t.cart.deliveryCalculated}</p>
        <Link href="/checkout" className="btn-primary mt-6 w-full py-3.5">{t.cart.checkout}</Link>
        {whatsapp && (
          <a href={whatsappLink(whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn-outline mt-3 w-full py-3">
            <MessageCircle className="h-4 w-4 text-sage-600" /> {t.cart.orderViaWhatsApp}
          </a>
        )}
        <Link href="/catalog" className="mt-4 block text-center text-sm text-muted hover:text-ink">{t.cart.continue}</Link>
      </aside>
    </div>
  );
}
