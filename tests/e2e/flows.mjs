// End-to-end smoke test of the important flows. Run against a running app:
//   BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... node tests/e2e/flows.mjs
// It creates data prefixed with "E2E" and removes it at the end (via the admin UI / Prisma).
import { createRequire } from "node:module";
// Uses an installed Playwright (npm i -D playwright && npx playwright install chromium).
const { chromium } = createRequire(import.meta.url)("playwright");
import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL;
const PASSWORD = process.env.ADMIN_PASSWORD;
const SHOTS = process.env.SHOTS_DIR || "";
const prisma = new PrismaClient();
const results = [];
const step = async (name, fn) => {
  try {
    await fn();
    results.push(["PASS", name]);
    console.log("  ✔", name);
  } catch (e) {
    results.push(["FAIL", name, e.message]);
    console.log("  ✘", name, "\n    ", e.message.split("\n")[0]);
  }
};

// Minimal valid PNG (solid green 64×64) for the upload test.
function png() {
  const w = 64, h = 64;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw.set([63, 125, 77], y * (w * 3 + 1) + 1 + x * 3);
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

let productId, orderToken, orderNumber;

try {
  console.log("Security");
  await step("admin pages redirect to login when signed out", async () => {
    const r = await page.goto(`${BASE}/admin/orders`);
    assert.match(page.url(), /\/admin\/login$/);
    assert.equal(r.status(), 200);
  });
  await step("admin APIs return 401 when signed out", async () => {
    const r1 = await page.request.get(`${BASE}/api/admin/export?type=orders`);
    assert.equal(r1.status(), 401);
    const r2 = await page.request.post(`${BASE}/api/admin/images`, { multipart: { file: { name: "a.png", mimeType: "image/png", buffer: png() } } });
    assert.equal(r2.status(), 401);
  });
  await step("telegram webhook rejects requests without secret", async () => {
    const r = await page.request.post(`${BASE}/api/telegram/webhook`, { data: { update_id: 1 } });
    assert.equal(r.status(), 403);
  });
  await step("cross-origin order POST is rejected", async () => {
    const r = await page.request.post(`${BASE}/api/orders`, { headers: { origin: "https://evil.example" }, data: {} });
    assert.equal(r.status(), 403);
  });
  await step("wrong password is rejected", async () => {
    await page.goto(`${BASE}/admin/login`);
    await page.fill("#email", EMAIL);
    await page.fill("#password", "wrong-password-123");
    await page.click("button[type=submit]");
    await page.getByRole("alert").waitFor();
  });
  await step("admin can log in", async () => {
    await page.fill("#password", PASSWORD);
    await page.click("button[type=submit]");
    await page.waitForURL(`${BASE}/admin`);
  });

  console.log("Admin setup");
  await step("settings: contacts and delivery fee", async () => {
    await page.goto(`${BASE}/admin/settings`);
    await page.fill("input[name=whatsapp]", "77000000000");
    await page.fill("input[name=deliveryFee]", "500");
    await page.fill("input[name=freeDeliveryFrom]", "20000");
    await page.locator("form", { has: page.locator("input[name=deliveryFee]") }).locator("button[type=submit]").click();
    await page.locator("text=✓").or(page.locator(".bg-sage-50.text-sage-700")).first().waitFor();
    const s = await prisma.setting.findUnique({ where: { key: "deliveryFee" } });
    assert.equal(s?.value, "500");
  });
  await step("create product with image", async () => {
    await page.goto(`${BASE}/admin/products/new`);
    await page.fill("input[name=nameKk]", "E2E Тест тауары");
    await page.fill("input[name=nameRu]", "E2E Тестовый товар");
    await page.fill("input[name=price]", "5000");
    await page.fill("input[name=cost]", "3000");
    await page.fill("input[name=stock]", "5");
    await page.selectOption("select[name=categoryId]", { index: 1 });
    await page.check("input[name=featured]");
    await page.setInputFiles("input[type=file]", { name: "test.png", mimeType: "image/png", buffer: png() });
    await page.locator("input[name=imageIds]").waitFor({ state: "attached", timeout: 15000 });
    await page.click("button:has-text('Сақтау'), button:has-text('Сохранить')");
    await page.waitForURL(/\/admin\/products\/[a-z0-9]+\?created=1/);
    productId = page.url().split("/products/")[1].split("?")[0];
    const p = await prisma.product.findUnique({ where: { id: productId }, include: { images: true } });
    assert.equal(p.price, 5000);
    assert.equal(p.images.length, 1);
  });
  await step("create promo code", async () => {
    await page.goto(`${BASE}/admin/discounts`);
    const form = page.locator(".border-dashed form");
    await form.locator("input[name=name]").fill("E2E promo");
    await form.locator("input[name=code]").fill("e2e10");
    await form.locator("input[name=value]").fill("10");
    await form.locator("button[type=submit]").click();
    await page.waitForFunction(async () => true);
    for (let i = 0; i < 20 && !(await prisma.discount.findUnique({ where: { code: "E2E10" } })); i++) await page.waitForTimeout(250);
    assert.ok(await prisma.discount.findUnique({ where: { code: "E2E10" } }));
  });

  console.log("Storefront");
  await step("product appears in catalog search", async () => {
    await page.goto(`${BASE}/catalog?q=E2E`);
    await page.locator("article", { hasText: "E2E" }).first().waitFor();
  });
  await step("product page + add to cart (qty 2)", async () => {
    const slug = (await prisma.product.findUnique({ where: { id: productId } })).slug;
    await page.goto(`${BASE}/product/${slug}`);
    await page.getByRole("button", { name: "+" }).click();
    await page.locator("button:has-text('Себетке қосу'), button:has-text('В корзину')").first().click();
    await page.goto(`${BASE}/cart`);
    await page.locator("text=10 000 ₸").first().waitFor();
  });
  await step("checkout validates required fields", async () => {
    await page.goto(`${BASE}/checkout`);
    await page.locator("aside button[type=submit]").first().click();
    await page.locator("p.text-red-600").first().waitFor();
  });
  await step("checkout with promo + delivery creates order", async () => {
    await page.fill("#name", "E2E Customer");
    await page.fill("#phone", "8 700 000 00 01");
    await page.fill("#address", "Сарыағаш, E2E көшесі 1");
    await page.fill("input[aria-label='Промокод']", "E2E10");
    await page.click("button:has-text('Қолдану'), button:has-text('Применить')");
    await page.locator("text=9 500 ₸").first().waitFor(); // 9000 goods + 500 delivery
    await page.locator("aside button[value=site]").click();
    await page.waitForURL(/\/order\/[a-z0-9]+/);
    orderToken = page.url().split("/order/")[1].split("?")[0];
    const o = await prisma.order.findUnique({ where: { publicToken: orderToken } });
    orderNumber = o.number;
    assert.equal(o.subtotal, 10000);
    assert.equal(o.discountTotal, 1000);
    assert.equal(o.deliveryFee, 500);
    assert.equal(o.total, 9500);
    assert.equal(o.costTotal, 6000);
    assert.equal(o.customerPhone, "+77000000001");
  });
  await step("stock was reserved (5 → 3)", async () => {
    assert.equal((await prisma.product.findUnique({ where: { id: productId } })).stock, 3);
  });
  await step("ordering more than stock is refused", async () => {
    const r = await page.request.post(`${BASE}/api/orders`, {
      headers: { origin: BASE },
      data: { name: "E2E Customer", phone: "+77000000001", method: "PICKUP", items: [{ productId, quantity: 50 }] },
    });
    assert.equal(r.status(), 409);
  });

  console.log("Order management");
  await step("order visible in admin and can be delivered + paid", async () => {
    const o = await prisma.order.findUnique({ where: { publicToken: orderToken } });
    await page.goto(`${BASE}/admin/orders`);
    await page.locator(`text=№${orderNumber}`).first().waitFor();
    await page.goto(`${BASE}/admin/orders/${o.id}`);
    await page.selectOption("select[name=status]", "DELIVERED");
    await page.locator("form", { has: page.locator("select[name=status]") }).locator("button[type=submit]").click();
    for (let i = 0; i < 20 && (await prisma.order.findUnique({ where: { id: o.id } })).status !== "DELIVERED"; i++) await page.waitForTimeout(250);
    await page.selectOption("select[name=paymentStatus]", "PAID");
    await page.locator("form", { has: page.locator("select[name=paymentStatus]") }).locator("button[type=submit]").click();
    for (let i = 0; i < 20 && (await prisma.order.findUnique({ where: { id: o.id } })).paymentStatus !== "PAID"; i++) await page.waitForTimeout(250);
    const after = await prisma.order.findUnique({ where: { id: o.id } });
    assert.equal(after.status, "DELIVERED");
    assert.ok(after.deliveredAt);
    assert.equal(after.amountPaid, 9500);
  });
  await step("receipt page renders", async () => {
    const o = await prisma.order.findUnique({ where: { publicToken: orderToken } });
    await page.goto(`${BASE}/admin/receipt/${o.id}`);
    await page.locator(`text=№${orderNumber}`).first().waitFor();
  });
  await step("manual order + cancel restores stock", async () => {
    await page.goto(`${BASE}/admin/orders/new`);
    await page.click("button:has-text('Жаңа клиент'), button:has-text('Новый клиент')");
    await page.locator("input[placeholder*='701']").fill("+7 700 000 00 02");
    await page.locator("section").first().locator("input").first().fill("E2E Manual");
    await page.locator("input[placeholder*='…']").last().fill("E2E");
    await page.locator("ul button", { hasText: "E2E" }).first().click();
    await page.locator("aside button:has-text('Құру'), aside button:has-text('Создать')").click();
    await page.waitForURL(/\/admin\/orders\/[a-z0-9]{20,}$/);
    assert.equal((await prisma.product.findUnique({ where: { id: productId } })).stock, 2);
    await page.selectOption("select[name=status]", "CANCELLED");
    await page.locator("form", { has: page.locator("select[name=status]") }).locator("button[type=submit]").click();
    for (let i = 0; i < 20 && (await prisma.product.findUnique({ where: { id: productId } })).stock !== 3; i++) await page.waitForTimeout(250);
    assert.equal((await prisma.product.findUnique({ where: { id: productId } })).stock, 3);
  });

  console.log("Finance");
  await step("record expenses", async () => {
    await page.goto(`${BASE}/admin/expenses`);
    for (const [cat, amount, desc] of [["ADVERTISING", "1000", "E2E ads"], ["PRODUCT_PURCHASE", "6000", "E2E stock"]]) {
      const form = page.locator("form", { has: page.locator("input[name=amount]") });
      await form.locator("select[name=category]").selectOption(cat);
      await form.locator("input[name=amount]").fill(amount);
      await form.locator("input[name=description]").fill(desc);
      await form.locator("button[type=submit]").click();
      for (let i = 0; i < 20 && !(await prisma.expense.findFirst({ where: { description: desc } })); i++) await page.waitForTimeout(250);
    }
    assert.equal(await prisma.expense.count({ where: { description: { startsWith: "E2E" } } }), 2);
  });
  await step("P&L is correct (revenue ≠ profit, purchases not double-counted)", async () => {
    // Compare the page against the expected deltas from this test's data only.
    const others = await prisma.order.aggregate({ where: { status: "DELIVERED", NOT: { publicToken: orderToken } }, _sum: { total: true, costTotal: true } });
    if ((others._sum.total ?? 0) !== 0) return console.log("    (skipped exact check: other delivered orders exist)");
    await page.goto(`${BASE}/admin/finance`);
    const body = await page.locator("main").innerText();
    for (const v of ["9 500", "6 000", "3 500", "2 500"]) assert.ok(body.replace(/ /g, " ").includes(v + " ₸"), `missing ${v}`);
  });
  await step("CSV exports download", async () => {
    for (const type of ["orders", "expenses", "report", "products"]) {
      const r = await page.request.get(`${BASE}/api/admin/export?type=${type}`);
      assert.equal(r.status(), 200);
      assert.match(r.headers()["content-type"], /text\/csv/);
    }
  });
  await step("dashboard renders with stats", async () => {
    await page.goto(`${BASE}/admin`);
    await page.locator("svg[role=img]").first().waitFor();
  });
  await step("marketing, telegram, import pages render", async () => {
    for (const p of ["/admin/marketing", "/admin/telegram", "/admin/products/import", "/admin/customers", "/admin/categories", "/admin/banners", "/admin/reviews", "/admin/faq"]) {
      const r = await page.goto(`${BASE}${p}`);
      assert.equal(r.status(), 200, p);
    }
  });

  console.log("i18n & responsive");
  await step("language switch to Russian", async () => {
    await page.goto(`${BASE}/`);
    await page.click("button:has-text('РУС')");
    await page.locator("h2:has-text('Категории')").waitFor();
    await page.click("button:has-text('ҚАЗ')");
    await page.locator("h2:has-text('Санаттар')").waitFor();
  });
  await step("mobile layout renders (390px)", async () => {
    const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const mp = await m.newPage();
    await mp.goto(`${BASE}/`);
    const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    assert.equal(overflow, false, "horizontal overflow on mobile");
    if (SHOTS) {
      await mp.screenshot({ path: `${SHOTS}/mobile-home.png`, fullPage: true });
      const slug = (await prisma.product.findUnique({ where: { id: productId } })).slug;
      await mp.goto(`${BASE}/product/${slug}`);
      await mp.screenshot({ path: `${SHOTS}/mobile-product.png` });
    }
    await m.close();
  });
  if (SHOTS) {
    await page.goto(`${BASE}/`);
    await page.screenshot({ path: `${SHOTS}/desktop-home.png`, fullPage: true });
    await page.goto(`${BASE}/admin`);
    await page.screenshot({ path: `${SHOTS}/admin-dashboard.png`, fullPage: true });
    await page.goto(`${BASE}/admin/finance`);
    await page.screenshot({ path: `${SHOTS}/admin-finance.png`, fullPage: true });
    const o = await prisma.order.findUnique({ where: { publicToken: orderToken } });
    if (o) { await page.goto(`${BASE}/admin/orders/${o.id}`); await page.screenshot({ path: `${SHOTS}/admin-order.png`, fullPage: true }); }
  }
  await step("no uncaught browser errors", async () => {
    assert.deepEqual(errors, []);
  });
} finally {
  if (process.env.KEEP_DATA !== "1") {
    // Cleanup E2E data
    const orders = await prisma.order.findMany({ where: { customerName: { startsWith: "E2E" } }, select: { id: true } });
    await prisma.order.deleteMany({ where: { id: { in: orders.map((o) => o.id) } } });
    await prisma.customer.deleteMany({ where: { name: { startsWith: "E2E" } } });
    await prisma.expense.deleteMany({ where: { description: { startsWith: "E2E" } } });
    await prisma.discount.deleteMany({ where: { code: "E2E10" } });
    const prods = await prisma.product.findMany({ where: { nameRu: { startsWith: "E2E" } }, include: { images: true } });
    await prisma.product.deleteMany({ where: { id: { in: prods.map((p) => p.id) } } });
    await prisma.storedImage.deleteMany({ where: { id: { in: prods.flatMap((p) => p.images.map((i) => i.imageId)) } } });
    await prisma.setting.deleteMany({ where: { key: { in: ["whatsapp", "deliveryFee", "freeDeliveryFrom"] } } });
    await prisma.loginAttempt.deleteMany({});
  }
  await browser.close();
  await prisma.$disconnect();
  const failed = results.filter((r) => r[0] === "FAIL");
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  if (SHOTS) fs.writeFileSync(`${SHOTS}/results.json`, JSON.stringify(results, null, 2));
  process.exit(failed.length ? 1 : 0);
}
