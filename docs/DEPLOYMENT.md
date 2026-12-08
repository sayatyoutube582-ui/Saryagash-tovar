# Deployment, backups and production checklist

## 1. Database

Use a managed PostgreSQL in or near your region, for example **Neon**, **Supabase**, **Railway**, or Postgres on a VPS.
Create an empty database and copy its connection string into `DATABASE_URL` (add `?sslmode=require` for cloud providers).
On serverless hosts, use the provider's **pooled** connection string. With Neon, the `-pooler` host plus `&pgbouncer=true` works.

Apply the schema and seed:

```bash
DATABASE_URL="…" npx prisma migrate deploy
DATABASE_URL="…" ADMIN_EMAIL="…" ADMIN_PASSWORD="…" npm run db:seed
```

## 2. Option A: Vercel

1. Push the repository to GitHub, then go to vercel.com → *Add New Project* → import it. Framework: Next.js (auto-detected).
2. **Environment variables** (Production): `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` (your final https domain) and, optionally, the `TELEGRAM_*` variables.
   `ADMIN_*` are needed only where you run the seed.
3. Build: Vercel automatically runs the `vercel-build` script, which applies pending migrations (`prisma migrate deploy`), runs the idempotent seed (creates the first admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` only if it doesn't exist, plus default categories/FAQ when empty) and then builds. So set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` in Vercel too. If `DATABASE_URL_UNPOOLED` is set (the Vercel Neon integration adds it), migrations and the seed use that direct connection automatically; the app itself uses the pooled `DATABASE_URL`.
4. Add your domain under *Settings → Domains*, update `NEXT_PUBLIC_SITE_URL`, and redeploy.
5. Limits: Vercel caps request bodies at 4.5 MB. Images are resized in the browser and are at most 4 MB, so uploads stay within it.
   The built-in rate limiter keeps counts in memory, separately on each instance. For stronger protection, add a **Vercel Firewall** rate-limit rule on `/api/orders` and `/admin/login`.

## 3. Option B: VPS / Docker (e.g. PS Cloud, Hoster.kz, Hetzner)

```bash
# on the server (Node 22 + PostgreSQL installed)
git clone <repo> sayat-ersag && cd sayat-ersag
npm ci
cp .env.example .env && nano .env        # production values
npx prisma migrate deploy && npm run db:seed
npm run build
npm i -g pm2 && pm2 start "npm start" --name sayat-ersag && pm2 save && pm2 startup
```

Put **Nginx or Caddy** in front with HTTPS (Let's Encrypt), and forward `X-Forwarded-For` and `X-Forwarded-Host` / `Host`.
Caddy example:

```
your-domain.kz {
  reverse_proxy localhost:3000
}
```

## 4. Database backups

Customer and financial data live only in PostgreSQL, product photos included, so **backing up the database backs up everything**.

- **Managed providers**: turn on automatic daily backups or point-in-time recovery (Neon, Supabase and Railway all offer it) and check the retention period. Keeping 7–30 days is recommended.
- **Your own dump** (any host), daily via cron, keeping 30 days:
  ```bash
  # /etc/cron.d/sayat-backup  — 03:15 every day
  15 3 * * * postgres pg_dump "$DATABASE_URL" -Fc -f /var/backups/sayat/sayat-$(date +\%F).dump && find /var/backups/sayat -name '*.dump' -mtime +30 -delete
  ```
  Also copy the dumps somewhere off the server, such as cloud storage or another machine.
- **Restore** (into an empty database):
  ```bash
  pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" sayat-2026-12-01.dump
  ```
- **Test a restore** into a scratch database at least once a quarter.
- A CSV export (Finance → export) is a handy readable copy, but it **is not** a full backup.

## 5. Production checklist

- [ ] `AUTH_SECRET` is a new random value of 32+ characters, different from development.
- [ ] Strong admin password; the seed password changed after first login (Settings → Change password).
- [ ] `NEXT_PUBLIC_SITE_URL` is the real https domain.
- [ ] Settings filled in: phone, WhatsApp, address, delivery fee and text.
- [ ] Products entered with accurate, permitted data and photos.
- [ ] Automatic backups enabled and one restore tested.
- [ ] Telegram (optional): token, webhook secret and admin chat ids set; *Set webhook* pressed; test message received.
- [ ] Footer and contacts say "independent distributor". Do not add official Ersağ logos or branding unless you have written permission.
- [ ] Have a native speaker review the Kazakh texts (`src/lib/i18n/dict.ts`).

## 6. Updating

```bash
git pull && npm ci && npx prisma migrate deploy && npm run build && pm2 restart sayat-ersag
```
On Vercel: run `prisma migrate deploy` against production when the update includes new migrations, then push to deploy.
