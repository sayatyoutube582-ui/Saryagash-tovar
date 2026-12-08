"use client";
import { useMemo, useState, useTransition } from "react";
import { Loader2, Plus, Trash2, AlertTriangle } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { formatKZT, cn } from "@/lib/format";
import { Field } from "./ui";
import { createAdminOrder, saveOrderItems } from "@/app/admin/(panel)/orders/actions";
import type { ActionState } from "@/lib/action";

export type PickProduct = { id: string; name: string; sku: string | null; price: number; salePrice: number; cost: number; stock: number; auto: boolean };
export type PickCustomer = { id: string; name: string; phone: string; address: string | null };
export type Line = { key: string; productId: string | null; productName: string; quantity: number; unitPrice: number; unitCost: number };

let seq = 0;
const k = () => `l${++seq}`;

function ProductPicker({ products, onPick, placeholder }: { products: PickProduct[]; onPick: (p: PickProduct) => void; placeholder: string }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (s ? products.filter((p) => p.name.toLowerCase().includes(s) || (p.sku ?? "").toLowerCase().includes(s)) : products).slice(0, 30);
  }, [q, products]);
  return (
    <div className="relative">
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        className="input"
      />
      {open && matches.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-line bg-white shadow-lift">
          {matches.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onPick(p);
                  setQ("");
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-sage-50"
              >
                <span className="min-w-0 truncate">{p.name}{p.sku ? <span className="text-muted"> · {p.sku}</span> : null}</span>
                <span className="shrink-0 text-xs text-muted">{formatKZT(p.salePrice)} · {p.stock}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ItemsTable({ lines, setLines, products, locked }: { lines: Line[]; setLines: (fn: (l: Line[]) => Line[]) => void; products: PickProduct[]; locked: boolean }) {
  const { t } = useT();
  const o = t.admin.orders;
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const upd = (key: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const add = (p: PickProduct) =>
    setLines((ls) => {
      const ex = ls.find((l) => l.productId === p.id);
      if (ex) return ls.map((l) => (l.key === ex.key ? { ...l, quantity: l.quantity + 1 } : l));
      return [...ls, { key: k(), productId: p.id, productName: p.name, quantity: 1, unitPrice: p.salePrice, unitCost: p.cost }];
    });
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="table-x min-w-[600px]">
          <thead>
            <tr><th>{o.product}</th><th className="w-24">{o.qty}</th><th className="w-32">{o.unitPrice}</th><th className="w-28 text-right">{o.lineTotal}</th><th className="w-10"></th></tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const p = l.productId ? byId.get(l.productId) : undefined;
              const short = p && p.auto && l.quantity > p.stock;
              return (
                <tr key={l.key}>
                  <td>
                    <div className="font-medium">{l.productName}</div>
                    {short && <div className="mt-0.5 flex items-center gap-1 text-xs text-gold-600"><AlertTriangle className="h-3 w-3" />{o.stockWarning} ({p!.stock})</div>}
                  </td>
                  <td><input type="number" min={1} max={999} value={l.quantity} disabled={locked} onChange={(e) => upd(l.key, { quantity: Math.max(1, Math.min(999, +e.target.value || 1)) })} className="input px-2 py-1.5" /></td>
                  <td><input type="number" min={0} value={l.unitPrice} disabled={locked} onChange={(e) => upd(l.key, { unitPrice: Math.max(0, +e.target.value || 0) })} className="input px-2 py-1.5" /></td>
                  <td className="text-right font-medium tabular-nums">{formatKZT(l.unitPrice * l.quantity)}</td>
                  <td>{!locked && <button type="button" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label={t.common.delete}><Trash2 className="h-4 w-4" /></button>}</td>
                </tr>
              );
            })}
            {lines.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-sm text-muted">—</td></tr>}
          </tbody>
        </table>
      </div>
      {!locked && <ProductPicker products={products} onPick={add} placeholder={`+ ${o.addItem}…`} />}
    </div>
  );
}

function Totals({ lines, deliveryFee, extraDiscount }: { lines: Line[]; deliveryFee: number; extraDiscount: number }) {
  const { t } = useT();
  const goods = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const cost = lines.reduce((s, l) => s + l.unitCost * l.quantity, 0);
  const extra = Math.min(extraDiscount, goods);
  const total = goods - extra + deliveryFee;
  return (
    <dl className="space-y-1.5 text-sm">
      <div className="flex justify-between"><dt className="text-muted">{t.cart.subtotal}</dt><dd className="tabular-nums">{formatKZT(goods)}</dd></div>
      {extra > 0 && <div className="flex justify-between text-sage-700"><dt>{t.cart.discount}</dt><dd className="tabular-nums">−{formatKZT(extra)}</dd></div>}
      <div className="flex justify-between"><dt className="text-muted">{t.cart.delivery}</dt><dd className="tabular-nums">{formatKZT(deliveryFee)}</dd></div>
      <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt>{t.cart.total}</dt><dd className="tabular-nums">{formatKZT(total)}</dd></div>
      <div className="flex justify-between text-xs text-muted"><dt>{t.admin.orders.cost}</dt><dd className="tabular-nums">{formatKZT(cost)}</dd></div>
      <div className="flex justify-between text-xs text-muted"><dt>{t.admin.orders.profit}</dt><dd className={cn("tabular-nums", goods - extra - cost < 0 && "text-red-600")}>{formatKZT(goods - extra - cost)}</dd></div>
    </dl>
  );
}

const payloadLines = (lines: Line[]) =>
  lines.map((l) => ({ productId: l.productId, productName: l.productName, quantity: l.quantity, unitPrice: l.unitPrice, unitCost: l.unitCost }));

/** Editing items of an existing order. */
export function OrderItemsEditor({ orderId, initial, products, deliveryFee: df, extraDiscount: ed, locked }: { orderId: string; initial: Omit<Line, "key">[]; products: PickProduct[]; deliveryFee: number; extraDiscount: number; locked: boolean }) {
  const { t } = useT();
  const [lines, setLinesState] = useState<Line[]>(() => initial.map((l) => ({ ...l, key: k() })));
  const setLines = (fn: (l: Line[]) => Line[]) => setLinesState(fn);
  const [deliveryFee, setDeliveryFee] = useState(df);
  const [extraDiscount, setExtraDiscount] = useState(ed);
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  return (
    <div className="space-y-4">
      {locked && <p className="rounded-xl bg-stone-50 px-3 py-2 text-xs text-muted">{t.admin.orders.locked}</p>}
      <ItemsTable lines={lines} setLines={setLines} products={products} locked={locked} />
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_1.3fr]">
        <Field label={t.admin.orders.deliveryFee}><input type="number" min={0} value={deliveryFee} disabled={locked} onChange={(e) => setDeliveryFee(Math.max(0, +e.target.value || 0))} className="input" /></Field>
        <Field label={t.admin.orders.extraDiscount}><input type="number" min={0} value={extraDiscount} disabled={locked} onChange={(e) => setExtraDiscount(Math.max(0, +e.target.value || 0))} className="input" /></Field>
        <Totals lines={lines} deliveryFee={deliveryFee} extraDiscount={extraDiscount} />
      </div>
      {!locked && (
        <div className="flex items-center gap-3">
          <button type="button" disabled={pending || !lines.length} className="btn-primary" onClick={() => start(async () => setState(await saveOrderItems(orderId, { items: payloadLines(lines), deliveryFee, extraDiscount })))}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}{t.admin.orders.saveItems}
          </button>
          {state?.ok && <span className="text-sm text-sage-700">✓ {t.common.saved}</span>}
          {state?.error && <span className="text-sm text-red-600">{state.error}</span>}
        </div>
      )}
    </div>
  );
}

/** Creating a new order manually (phone/WhatsApp/in-person sales). */
export function NewOrderForm({ products, customers, defaultCustomerId, defaultDeliveryFee }: { products: PickProduct[]; customers: PickCustomer[]; defaultCustomerId?: string; defaultDeliveryFee: number }) {
  const { t } = useT();
  const o = t.admin.orders;
  const [mode, setMode] = useState<"existing" | "new">(defaultCustomerId || customers.length ? "existing" : "new");
  const [customerId, setCustomerId] = useState(defaultCustomerId ?? "");
  const [custQ, setCustQ] = useState("");
  const [nc, setNc] = useState({ name: "", phone: "", address: "" });
  const [lines, setLinesState] = useState<Line[]>([]);
  const setLines = (fn: (l: Line[]) => Line[]) => setLinesState(fn);
  const [method, setMethod] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
  const [address, setAddress] = useState(customers.find((c) => c.id === defaultCustomerId)?.address ?? "");
  const [deliveryFee, setDeliveryFee] = useState(defaultDeliveryFee);
  const [extraDiscount, setExtraDiscount] = useState(0);
  const [source, setSource] = useState<"MANUAL" | "WHATSAPP" | "TELEGRAM" | "WEBSITE">("MANUAL");
  const [status, setStatus] = useState<"NEW" | "CONFIRMED" | "PREPARING" | "DELIVERED">("CONFIRMED");
  const [customerNote, setCustomerNote] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();

  const filteredCustomers = useMemo(() => {
    const s = custQ.trim().toLowerCase();
    const digits = s.replace(/\D/g, "");
    return customers.filter((c) => !s || c.name.toLowerCase().includes(s) || (digits.length >= 3 && c.phone.includes(digits))).slice(0, 50);
  }, [custQ, customers]);

  const submit = () =>
    start(async () => {
      const res = await createAdminOrder({
        customerId: mode === "existing" ? customerId || null : null,
        newCustomer: mode === "new" ? nc : null,
        items: payloadLines(lines),
        deliveryMethod: method,
        deliveryAddress: method === "DELIVERY" ? address : null,
        deliveryFee: method === "DELIVERY" ? deliveryFee : 0,
        extraDiscount,
        customerNote,
        internalNote,
        source,
        status,
      });
      setState(res);
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="card space-y-4 p-5">
          <div className="flex gap-2">
            {(["existing", "new"] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)} className={cn("btn-sm", mode === m ? "btn-primary" : "btn-outline")}>
                {m === "existing" ? o.existingCustomer : o.newCustomer}
              </button>
            ))}
          </div>
          {mode === "existing" ? (
            <div className="space-y-2">
              <input value={custQ} onChange={(e) => setCustQ(e.target.value)} placeholder={t.admin.customers.searchPh} className="input" />
              <select
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  const c = customers.find((x) => x.id === e.target.value);
                  if (c?.address && !address) setAddress(c.address);
                }}
                className="input"
                size={Math.min(6, Math.max(2, filteredCustomers.length + 1))}
              >
                <option value="">— {o.selectCustomer} —</option>
                {filteredCustomers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
              </select>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t.admin.customers.name}><input value={nc.name} onChange={(e) => setNc({ ...nc, name: e.target.value })} className="input" /></Field>
              <Field label={t.admin.customers.phone}><input value={nc.phone} onChange={(e) => setNc({ ...nc, phone: e.target.value })} type="tel" placeholder={t.checkout.phoneHint} className="input" /></Field>
            </div>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">{o.items}</h2>
          <ItemsTable lines={lines} setLines={setLines} products={products} locked={false} />
        </section>
        <section className="card grid gap-4 p-5 sm:grid-cols-2">
          <Field label={o.deliveryMethod}>
            <select value={method} onChange={(e) => setMethod(e.target.value as "DELIVERY" | "PICKUP")} className="input">
              <option value="DELIVERY">{t.deliveryMethod.DELIVERY}</option>
              <option value="PICKUP">{t.deliveryMethod.PICKUP}</option>
            </select>
          </Field>
          {method === "DELIVERY" && <Field label={o.deliveryFee}><input type="number" min={0} value={deliveryFee} onChange={(e) => setDeliveryFee(Math.max(0, +e.target.value || 0))} className="input" /></Field>}
          {method === "DELIVERY" && <Field label={o.address} className="sm:col-span-2"><input value={address} onChange={(e) => setAddress(e.target.value)} className="input" /></Field>}
          <Field label={o.customerNote}><textarea value={customerNote} onChange={(e) => setCustomerNote(e.target.value)} rows={2} className="input" /></Field>
          <Field label={o.internalNote}><textarea value={internalNote} onChange={(e) => setInternalNote(e.target.value)} rows={2} className="input" /></Field>
        </section>
      </div>
      <aside className="card h-fit space-y-4 p-5 lg:sticky lg:top-24">
        <Field label={o.source}>
          <select value={source} onChange={(e) => setSource(e.target.value as typeof source)} className="input">
            {(["MANUAL", "WHATSAPP", "TELEGRAM", "WEBSITE"] as const).map((s) => <option key={s} value={s}>{t.source[s]}</option>)}
          </select>
        </Field>
        <Field label={o.status}>
          <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="input">
            {(["NEW", "CONFIRMED", "PREPARING", "DELIVERED"] as const).map((s) => <option key={s} value={s}>{t.status[s]}</option>)}
          </select>
        </Field>
        <Field label={o.extraDiscount}><input type="number" min={0} value={extraDiscount} onChange={(e) => setExtraDiscount(Math.max(0, +e.target.value || 0))} className="input" /></Field>
        <Totals lines={lines} deliveryFee={method === "DELIVERY" ? deliveryFee : 0} extraDiscount={extraDiscount} />
        {state?.error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
        <button type="button" onClick={submit} disabled={pending || !lines.length} className="btn-primary w-full py-3">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} {t.common.create}
        </button>
      </aside>
    </div>
  );
}
