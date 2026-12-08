"use client";
import { useMemo, useRef, useState } from "react";
import { Download, MessageCircle } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { formatKZT } from "@/lib/format";
import { whatsappLink } from "@/lib/phone";
import { CopyButton } from "@/components/ui/CopyButton";
import { Field } from "./ui";

export type MkProduct = {
  id: string; slug: string; nameKk: string; nameRu: string; shortKk: string; shortRu: string; volume: string;
  price: number; salePrice: number; image: string | null; category: string;
};

type L = "kk" | "ru";
const tx = {
  kk: { price: "Бағасы", was: "орнына", order: "Тапсырыс беру", delivery: "Сарыағаш бойынша жеткізу", link: "Толығырақ", ask: "Сұрақтарыңыз болса, жазыңыз!", sale: "Жеңілдік!", newIn: "Қолжетімді" },
  ru: { price: "Цена", was: "вместо", order: "Заказать", delivery: "Доставка по Сарыагашу", link: "Подробнее", ask: "Есть вопросы — пишите!", sale: "Скидка!", newIn: "В наличии" },
};

/** Captions are assembled only from the distributor's own product fields — no invented claims. */
function caption(p: MkProduct, lang: L, tone: string, platform: string, hashtags: boolean, site: string, whatsapp: string) {
  const s = tx[lang];
  const name = lang === "kk" ? p.nameKk || p.nameRu : p.nameRu || p.nameKk;
  const short = lang === "kk" ? p.shortKk || p.shortRu : p.shortRu || p.shortKk;
  const sale = p.salePrice < p.price;
  const priceLine = sale ? `${s.price}: ${formatKZT(p.salePrice)} (${s.was} ${formatKZT(p.price)})` : `${s.price}: ${formatKZT(p.price)}`;
  const url = `${site}/product/${p.slug}`;
  const tags = hashtags ? "\n\n" + ["#ersag", "#сарыагаш", "#saryagash", lang === "kk" ? "#ersagқазақстан" : "#ersagказахстан"].join(" ") : "";
  const contact = whatsapp ? `\n📲 WhatsApp: wa.me/${whatsapp.replace(/\D/g, "")}` : "";
  if (tone === "short") return `${sale ? "🔥 " : "🌿 "}${name}${p.volume ? ` · ${p.volume}` : ""}\n${priceLine}\n${platform === "instagram" ? s.link + " — link in bio" : url}${tags}`;
  const head = tone === "promo" ? `🔥 ${s.sale} 🔥\n\n✨ ${name}` : `🌿 ${name}`;
  return [
    head,
    short ? `\n${short}` : "",
    p.volume ? `\n📦 ${p.volume}` : "",
    `\n💰 ${priceLine}`,
    `\n🚚 ${s.delivery}`,
    `\n\n${s.ask}`,
    contact,
    platform !== "instagram" ? `\n🔗 ${url}` : "",
    tags,
  ].join("");
}

function waDescription(p: MkProduct, lang: L, site: string) {
  const s = tx[lang];
  const name = lang === "kk" ? p.nameKk || p.nameRu : p.nameRu || p.nameKk;
  const short = lang === "kk" ? p.shortKk || p.shortRu : p.shortRu || p.shortKk;
  return [`*${name}*`, short, p.volume ? `📦 ${p.volume}` : "", `💰 ${s.price}: *${formatKZT(p.salePrice)}*${p.salePrice < p.price ? ` ~${formatKZT(p.price)}~` : ""}`, `🚚 ${s.delivery}`, `🔗 ${site}/product/${p.slug}`].filter(Boolean).join("\n");
}

export function MarketingTools({ products, site, whatsapp, storeName }: { products: MkProduct[]; site: string; whatsapp: string; storeName: string }) {
  const { t, lang: uiLang } = useT();
  const m = t.admin.marketing;
  const [id, setId] = useState(products[0]?.id ?? "");
  const [lang, setLang] = useState<L>(uiLang);
  const [tone, setTone] = useState("friendly");
  const [platform, setPlatform] = useState("instagram");
  const [hashtags, setHashtags] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  const p = products.find((x) => x.id === id);
  const text = useMemo(() => (p ? caption(p, lang, tone, platform, hashtags, site, whatsapp) : ""), [p, lang, tone, platform, hashtags, site, whatsapp]);

  if (!p) return <div className="card p-10 text-center text-muted">{t.admin.products.empty}</div>;
  const name = lang === "kk" ? p.nameKk || p.nameRu : p.nameRu || p.nameKk;
  const productUrl = `${site}/product/${p.slug}`;

  const downloadCard = async () => {
    const c = canvas.current!;
    const S = 1080;
    c.width = S;
    c.height = S;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, "#f3f8f3");
    g.addColorStop(1, "#f7efd9");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    if (p.image) {
      const img = new Image();
      img.src = p.image;
      await img.decode().catch(() => null);
      if (img.naturalWidth) {
        const box = 640, x = (S - box) / 2, y = 90;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, box, box, 48);
        ctx.clip();
        ctx.fillStyle = "#fff";
        ctx.fillRect(x, y, box, box);
        const r = Math.max(box / img.naturalWidth, box / img.naturalHeight);
        const w = img.naturalWidth * r, h = img.naturalHeight * r;
        ctx.drawImage(img, x + (box - w) / 2, y + (box - h) / 2, w, h);
        ctx.restore();
      }
    }
    ctx.fillStyle = "#1d2a23";
    ctx.textAlign = "center";
    ctx.font = "600 52px Georgia, serif";
    const words = name.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width > 920 && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    lines.push(cur);
    lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, S / 2, 810 + i * 62));
    ctx.font = "700 64px Arial, sans-serif";
    ctx.fillStyle = "#1f7a45";
    ctx.fillText(formatKZT(p.salePrice), S / 2, 980);
    if (p.salePrice < p.price) {
      ctx.font = "400 36px Arial, sans-serif";
      ctx.fillStyle = "#5f6f66";
      ctx.fillText(formatKZT(p.price), S / 2, 1030);
    }
    ctx.font = "700 26px Arial, sans-serif";
    ctx.fillStyle = "#a8853a";
    ctx.textAlign = "left";
    ctx.fillText(storeName, 48, 60);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${p.slug}.png`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <p className="rounded-xl bg-gold-100/60 px-4 py-3 text-sm text-gold-600">{m.consentNote}</p>
      <div className="card grid gap-3 p-4 sm:grid-cols-[2fr_1fr]">
        <Field label={m.selectProduct}>
          <select value={id} onChange={(e) => setId(e.target.value)} className="input">
            {products.map((x) => <option key={x.id} value={x.id}>{uiLang === "kk" ? x.nameKk || x.nameRu : x.nameRu || x.nameKk}</option>)}
          </select>
        </Field>
        <Field label={m.language}>
          <select value={lang} onChange={(e) => setLang(e.target.value as L)} className="input"><option value="kk">Қазақша</option><option value="ru">Русский</option></select>
        </Field>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 font-semibold">{m.promoCards}</h2>
          <div className="mx-auto aspect-square max-w-sm overflow-hidden rounded-3xl bg-gradient-to-br from-sage-50 to-gold-100 p-6 text-center shadow-soft">
            <p className="text-left text-[10px] font-bold uppercase tracking-widest text-gold-600">{storeName}</p>
            <div className="mx-auto mt-2 aspect-square w-3/5 overflow-hidden rounded-2xl bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.image && <img src={p.image} alt="" className="h-full w-full object-cover" />}
            </div>
            <p className="heading mt-3 line-clamp-2 text-lg font-semibold">{name}</p>
            <p className="text-xl font-bold text-sage-700">{formatKZT(p.salePrice)}</p>
            {p.salePrice < p.price && <p className="text-sm text-muted line-through">{formatKZT(p.price)}</p>}
          </div>
          <canvas ref={canvas} className="hidden" />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={downloadCard} className="btn-primary btn-sm"><Download className="h-3.5 w-3.5" />{m.downloadCard}</button>
          </div>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="font-semibold">{m.waText}</h2>
          <pre className="whitespace-pre-wrap rounded-xl bg-sage-50 p-4 font-sans text-sm">{waDescription(p, lang, site)}</pre>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={waDescription(p, lang, site)} />
            <a href={`https://wa.me/?text=${encodeURIComponent(waDescription(p, lang, site))}`} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm"><MessageCircle className="h-3.5 w-3.5" />WhatsApp</a>
          </div>
          <div className="space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex items-center justify-between gap-2"><span className="text-muted">{m.productLink}</span><CopyButton text={productUrl} label={productUrl.replace(/^https?:\/\//, "").slice(0, 38)} /></div>
            {whatsapp && <div className="flex items-center justify-between gap-2"><span className="text-muted">{m.waLink}</span><CopyButton text={whatsappLink(whatsapp, `${name} — ${productUrl}`)} label={`wa.me/${whatsapp.replace(/\D/g, "")}`} /></div>}
          </div>
        </section>
      </div>

      <section className="card p-5">
        <h2 className="mb-4 font-semibold">{m.captionGen}</h2>
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <Field label={m.platform}>
            <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="input">
              <option value="instagram">Instagram</option><option value="telegram">Telegram</option><option value="whatsapp">WhatsApp Status</option>
            </select>
          </Field>
          <Field label={m.tone}>
            <select value={tone} onChange={(e) => setTone(e.target.value)} className="input">
              <option value="friendly">{m.toneFriendly}</option><option value="short">{m.toneShort}</option><option value="promo">{m.tonePromo}</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 pt-7 text-sm"><input type="checkbox" checked={hashtags} onChange={(e) => setHashtags(e.target.checked)} className="h-4 w-4 accent-sage-700" />{m.hashtags}</label>
        </div>
        <textarea value={text} readOnly rows={10} className="input font-sans" />
        <div className="mt-3"><CopyButton text={text} /></div>
      </section>
    </div>
  );
}
