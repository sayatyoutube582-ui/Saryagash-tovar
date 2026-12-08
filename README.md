# SAYAT ERSAG BUSINESS

Online store and back-office for an **independent Ersağ distributor in Saryagash, Kazakhstan**.
It is not an official Ersağ company platform and does not claim any affiliation, authorization or partnership.

- **Storefront** (Kazakh by default, plus Russian): catalog, categories, search and filters, product pages, cart, checkout, WhatsApp ordering, delivery info, FAQ, contacts, reviews.
- **Admin panel**: dashboard, orders, customers, products (with photos), CSV import/export, categories, finance (P&L, cash flow, CSV), expenses, discounts and promo codes, banners, reviews, FAQ, marketing tools, settings, and Telegram bot status.
- **Telegram bot**: catalog, search, ordering, order notifications to the admin, status notifications to the customer, and admin commands.

No products, prices, ingredients, health claims or reviews ship with the app. The distributor enters them, by hand or by CSV import.

---

## Tech stack and decisions

| Area | Choice | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router, Server Components, Server Actions), TypeScript | One deployable app with SSR, API routes and a proxy (middleware) |
| Styling | **Tailwind CSS v4**, custom design tokens (white, soft sage green, subtle gold), Inter and Lora fonts with Cyrillic-ext glyphs for Kazakh letters | |
| Database | **PostgreSQL + Prisma 6** | Typed queries and versioned migrations |
| Auth | Own implementation: **bcrypt** (cost 12) password hashes, **HS256 JWT** in an `httpOnly`, `SameSite=Lax`, `Secure` cookie, session version kept in the DB | Few dependencies. Changing a password or deactivating an admin cancels every existing session |
| Validation | **zod** on every server action and API route | |
| Images | Stored **in Postgres** (`StoredImage`), served from `/api/images/:id` with immutable caching. Resized in the browser to max 1600 px WebP before upload. File type is checked from the file's first bytes | Works on any host, serverless included, with no extra storage service |
| i18n | Own dictionary (`src/lib/i18n/dict.ts`), language kept in a `lang` cookie, **default `kk`** | No URL prefixes. Every UI string exists in both languages |
| Cache Components | Turned **off** (`cacheComponents: false`) | Every page depends on live stock, the language cookie or admin data |

### Accounting rules (`src/lib/finance.ts`)

- **Revenue** counts when an order is **Delivered** (`deliveredAt`), at the order total: goods after discounts plus the delivery fee charged to the customer.
- **COGS** is the purchase cost of the items sold. It is copied onto each order line when the order is created, so later price changes don't alter past results.
- **Gross profit** = Revenue − COGS.
- **Operating expenses** = delivery + advertising + other expense records.
- **Net profit** = Gross profit − Operating expenses.
- **Product purchases** (stock bought) appear **only in cash flow**. Their cost already reaches profit through COGS when goods sell, so profit is not reduced twice.
- **Cash flow** = payments received (`amountPaid`, dated by `paidAt`) − all expenses, purchases included.
- Payment status is tracked separately from order status. Delivered but unpaid amounts show as receivables.
- Reports use Kazakhstan time (UTC+5). Weeks start on Monday.

### Stock rules (`src/lib/orders.ts`)

Stock is reserved when an order is created. Cancelling returns it, and restoring a cancelled order takes it again. Editing an order's items adjusts only the difference.
For customer orders, products set to *Auto* availability cannot go below zero. The check runs inside the database transaction, so two orders placed at once cannot oversell.
*On request* or forced *In stock* products may go negative. Admin orders are never blocked; the editor shows a warning instead.

---

## Getting started (local)

Requires **Node.js 20+** (tested on 22) and **PostgreSQL 14+**.

```bash
npm install
cp .env.example .env            # then fill DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npx prisma migrate deploy       # or: npm run db:migrate   (creates the schema)
npm run db:seed                 # first OWNER admin + suggested categories + generic FAQ
npm run dev                     # http://localhost:3000
```

Generate secrets with `openssl rand -base64 48`.

### Admin account

- Admin panel: **`/admin`**. Signed-out visitors are sent to `/admin/login`.
- `npm run db:seed` creates the first **OWNER** from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (at least 10 characters). It never overwrites an existing account.
- To create or reset an admin from the command line (a reset signs that user out everywhere):
  ```bash
  npm run admin:create -- owner@example.com "A-Strong-Password-2026" "Sayat" OWNER
  ```
- Inside the panel: **Settings → Admins**. Only an OWNER can add MANAGER/OWNER accounts or deactivate them, and anyone can change their own password.
- After 5 failed logins for one email, or 20 from one IP, logins are blocked for 15 minutes.

### First steps after login

1. **Settings**: phone, WhatsApp number (international format, e.g. `77011234567`), Telegram, Instagram, address, working hours, delivery fee and free-delivery threshold, delivery text.
2. **Categories**: review the suggested ones (household cleaning, laundry, personal care, cosmetics, perfumes, food supplements). Rename, reorder or hide them as needed.
3. **Products**: add by hand or with **CSV import** (template on the import page). Use only accurate information and photos you supplied yourself or that an official source permits.
4. Optional: FAQ, banners, discounts and promo codes, and **genuine** customer reviews (with the customer's permission).

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` / `npm run lint` | TypeScript / ESLint |
| `npm test` | Unit tests (Vitest): pricing, totals, accounting time buckets, phone, CSV |
| `npm run test:e2e` | Browser flow test (Playwright) against a running app. Needs `BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and Playwright installed (`npm i -D playwright && npx playwright install chromium`). It creates `E2E…` data and deletes it afterwards. **Run it against development or staging, never production.** |
| `npm run db:migrate` | Create and apply a migration (development) |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed admin, categories and FAQ |
| `npm run admin:create` | Create or reset an admin |

---

## CSV import format

Header row is required. Columns (all optional except a name and `price` for new products):

`sku, slug, nameKk, nameRu, shortKk, shortRu, descriptionKk, descriptionRu, volume, price, cost, stock, lowStockThreshold, category, featured, isActive, availability`

- `category`: a category slug or exact name.
- `availability`: `AUTO | IN_STOCK | ON_REQUEST | UNAVAILABLE`.
- `featured` / `isActive`: `1/0`, `yes/no`, `да/нет`, or `иә`.
- Rows matching an existing `sku` (or `slug`) **update** that product, and only the non-empty columns change. Other rows create new products.
- Products → Import → *Export* downloads the current catalog in the same format, so you can edit it in Excel and import it back.

---

## Telegram bot

What you need (the app runs fine without it; every Telegram call quietly does nothing when no token is set):

| Variable | Where to get it |
|---|---|
| `TELEGRAM_BOT_TOKEN` | @BotFather → `/newbot` |
| `TELEGRAM_WEBHOOK_SECRET` | Any random string (`openssl rand -hex 32`). Telegram sends it back in a header, and the webhook rejects requests without it |
| `TELEGRAM_ADMIN_CHAT_IDS` | Message `/myid` to your bot. Several ids can be listed, separated by commas |
| `NEXT_PUBLIC_SITE_URL` | Must be a public `https://` URL |

Then open **Admin → Telegram bot → Set webhook**, followed by **Send test message**.

- Customer commands: `/start`, `/catalog`, `/search <text>` (or just type a product name), `/cancel`, `/lang`, `/myid`. Ordering asks for quantity, then phone (contact button), name, pickup or delivery, address, and confirmation. The order is saved with source *Telegram*.
- Admin commands (from chats listed in `TELEGRAM_ADMIN_CHAT_IDS` only): `/orders`, `/order 12`, `/status 12 delivered`, `/stats`, `/lowstock`, `/adminhelp`.
- Admins are notified of every new order, from the website, WhatsApp checkout or Telegram. When an order came from Telegram, the customer gets a message on status changes; the admin can untick this per change.

---

## Marketing and consent

The marketing page builds promo cards (PNG download), copyable WhatsApp descriptions, product and WhatsApp links, and social media captions.
Captions are put together **only from the product data you entered**. Nothing is invented.
The app **never sends bulk messages**. Customers give marketing consent through a checkbox at checkout, or the admin records consent they gave. Filter **Customers → consented** before sending any promotion by hand, and only to those people.

---

## Security summary

- Every admin page, server action and admin API route calls `requireAdmin()`, which checks the session against the database. `src/proxy.ts` adds a quick first check on `/admin/*`.
- Passwords are hashed with bcrypt. Login takes the same time whether or not the email exists, and failed attempts are limited.
- Every input is validated with zod on the server. Prices are always recalculated on the server, so the client cannot set them.
- CSRF: Server Actions check the request origin (built into Next.js), JSON endpoints check `Origin`, and cookies are `SameSite=Lax`.
- Security headers: CSP, `X-Frame-Options: DENY`, `nosniff`, HSTS, Referrer-Policy and Permissions-Policy.
- Uploads: admin only, at most 4 MB, file type checked from the content, stored in the database (never on disk), served with `nosniff`.
- CSV exports guard against formula injection.
- Customer data is never public. The order confirmation page uses a random token and shows only order items and totals.
- Secrets live only in environment variables. Only `NEXT_PUBLIC_SITE_URL` reaches the browser.

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for deployment, backups and the production checklist.

## Project structure

```
prisma/              schema.prisma, migrations, seed.ts
scripts/             create-admin.ts
src/proxy.ts         admin route guard (Next 16 "proxy", formerly middleware)
src/app/(store)/     public storefront pages
src/app/admin/       login, receipt, (panel)/… admin pages and server actions
src/app/api/         orders, cart quote, images, admin export/upload, telegram webhook
src/components/      store/, admin/, ui/
src/lib/             db, auth, session, orders, pricing, finance, catalog, settings, telegram(-bot), i18n, validation
tests/unit/          Vitest
tests/e2e/flows.mjs  Playwright flow test
```
