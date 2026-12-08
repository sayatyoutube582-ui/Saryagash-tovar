import { CheckCircle2, XCircle } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { tgCall, adminChatIds, telegramConfigured } from "@/lib/telegram";
import { PageHeader } from "@/components/admin/ui";
import { ActionForm, SubmitButton } from "@/components/admin/ActionForm";
import { setupWebhook, sendTest } from "./actions";

export default async function TelegramPage() {
  await requireAdmin();
  const { t } = await getT();
  const tg = t.admin.telegram;
  const configured = telegramConfigured();
  const [me, info] = configured ? await Promise.all([tgCall("getMe", {}), tgCall("getWebhookInfo", {})]) : [null, null];
  const bot = me?.ok ? (me.result as { username: string }) : null;
  const wh = info?.ok ? (info.result as { url: string; pending_update_count: number; last_error_message?: string }) : null;
  const row = (ok: boolean, label: string, detail?: string) => (
    <li className="flex items-start gap-2">
      {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-600" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />}
      <span>{label}{detail && <span className="block text-xs text-muted">{detail}</span>}</span>
    </li>
  );
  return (
    <>
      <PageHeader title={tg.title} />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-4 p-5">
          <ul className="space-y-3 text-sm">
            {row(configured, configured ? tg.configured : tg.notConfigured, "TELEGRAM_BOT_TOKEN")}
            {row(!!bot, bot ? `@${bot.username}` : "getMe", me && !me.ok ? me.reason : undefined)}
            {row(!!process.env.TELEGRAM_WEBHOOK_SECRET, "TELEGRAM_WEBHOOK_SECRET")}
            {row(adminChatIds().length > 0, tg.adminChats, adminChatIds().join(", ") || "—")}
            {row(!!wh?.url, tg.webhookInfo, wh ? `${wh.url || "—"} · pending: ${wh.pending_update_count}${wh.last_error_message ? ` · ${wh.last_error_message}` : ""}` : undefined)}
            {row((process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://"), "NEXT_PUBLIC_SITE_URL (https)", process.env.NEXT_PUBLIC_SITE_URL)}
          </ul>
          <div className="flex flex-wrap gap-3">
            <ActionForm action={setupWebhook} className="space-y-2"><SubmitButton>{tg.setWebhook}</SubmitButton></ActionForm>
            <ActionForm action={sendTest} className="space-y-2"><SubmitButton className="btn-outline">{tg.testMessage}</SubmitButton></ActionForm>
          </div>
        </section>
        <section className="card p-5 text-sm leading-relaxed">
          <h2 className="mb-3 font-semibold">{tg.howTo}</h2>
          <ol className="list-decimal space-y-2 pl-5 text-muted">
            <li>Telegram → <b>@BotFather</b> → <code>/newbot</code> → copy the token into <code>TELEGRAM_BOT_TOKEN</code>.</li>
            <li>Generate a random secret (e.g. <code>openssl rand -hex 32</code>) → <code>TELEGRAM_WEBHOOK_SECRET</code>.</li>
            <li>Set <code>NEXT_PUBLIC_SITE_URL</code> to your public https domain and redeploy.</li>
            <li>Press “{tg.setWebhook}”.</li>
            <li>Write <code>/myid</code> to the bot, put the number into <code>TELEGRAM_ADMIN_CHAT_IDS</code> (comma-separated), redeploy, then press “{tg.testMessage}”.</li>
          </ol>
          <h3 className="mb-2 mt-5 font-semibold">Customer commands</h3>
          <p className="text-muted"><code>/start /catalog /search /cancel /lang /myid</code> — catalog browsing, search and ordering (quantity → phone → name → pickup/delivery → confirm).</p>
          <h3 className="mb-2 mt-4 font-semibold">Admin commands</h3>
          <p className="text-muted"><code>/orders</code>, <code>/order 12</code>, <code>/status 12 delivered</code>, <code>/stats</code>, <code>/lowstock</code>, <code>/adminhelp</code></p>
        </section>
      </div>
    </>
  );
}
